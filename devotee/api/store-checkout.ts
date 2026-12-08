import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { z } from 'zod';
import { resolveCart, STORE_MAX_QUANTITY, STORE_PRODUCTS } from '../src/shared/mock-data/store.ts';

const orderId = z.string().regex(/^order_[a-zA-Z0-9]+$/);
const paymentId = z.string().regex(/^pay_[a-zA-Z0-9]+$/);
const signature = z.string().regex(/^[a-f\d]{64}$/i);
const checkoutResponse = z.object({
  razorpay_order_id: orderId,
  razorpay_payment_id: paymentId,
  razorpay_signature: signature,
});
const requestSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('create'),
    lines: z.array(z.object({
      productId: z.string(),
      quantity: z.number().int().min(1).max(STORE_MAX_QUANTITY),
    })).min(1).max(STORE_PRODUCTS.length),
    fulfilment: z.enum(['collect', 'post']),
  }),
  z.object({
    action: z.literal('status'),
    order: z.object({
      id: orderId,
      amount: z.number().int().positive(),
      token: signature,
    }),
    payment: checkoutResponse.optional(),
  }),
]);
const paymentSchema = z.object({
  id: paymentId,
  order_id: orderId,
  amount: z.number(),
  currency: z.string(),
  status: z.string(),
});

async function readBody(req: IncomingMessage & { body?: unknown }) {
  if (req.body !== undefined) return req.body;
  let data = '';
  for await (const chunk of req) {
    data += chunk.toString();
    if (data.length > 4096) throw new Error('Checkout request too large');
  }
  return JSON.parse(data) as unknown;
}

function signaturesMatch(expected: string, supplied: string) {
  return timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(supplied, 'hex'));
}

export function createStoreCheckoutHandler(env: Record<string, string | undefined>) {
  const key = env.RAZORPAY_KEY_ID;
  const secret = env.RAZORPAY_KEY_SECRET;

  return async (req: IncomingMessage, res: ServerResponse) => {
    function respond(status: number, body: object) {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(body));
    }

    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return respond(405, { error: 'method' });
    }
    if (!req.headers['content-type']?.startsWith('application/json')) {
      return respond(415, { error: 'invalid' });
    }
    if (!key?.startsWith('rzp_test_') || !secret) {
      return respond(503, { error: 'unavailable' });
    }
    const input = requestSchema.safeParse(await readBody(req).catch(() => undefined));
    if (!input.success) return respond(400, { error: 'invalid' });

    const sign = (value: string) => createHmac('sha256', secret).update(value).digest('hex');
    const orderToken = (id: string, amount: number) => sign(`store:${key}:${id}:${amount}`);
    const gateway = async (path: string, data?: object) => {
      const response = await fetch(`https://api.razorpay.com/v1/${path}`, {
        method: data ? 'POST' : 'GET',
        headers: {
          Authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString('base64')}`,
          'Content-Type': 'application/json',
        },
        body: data ? JSON.stringify(data) : undefined,
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw new Error(`Razorpay returned ${response.status}`);
      return response.json();
    };

    try {
      if (input.data.action === 'create') {
        const { lines, fulfilment } = input.data;
        const cart = resolveCart(lines, fulfilment);
        if (cart.lines.length !== lines.length || new Set(lines.map((line) => line.productId)).size !== lines.length) {
          return respond(400, { error: 'invalid' });
        }
        const amount = cart.total * 100;
        const result = await gateway('orders', {
          amount,
          currency: 'INR',
          receipt: `amt_${randomUUID().replace(/-/g, '')}`,
          notes: {
            items: lines.map(({ productId, quantity }) => `${productId}:${quantity}`).join(', '),
            fulfilment,
          },
        });
        const order = z.object({ id: orderId, amount: z.literal(amount), currency: z.literal('INR') }).parse(result);
        return respond(201, { ...order, key, token: orderToken(order.id, amount) });
      }

      const { order, payment } = input.data;
      if (!signaturesMatch(orderToken(order.id, order.amount), order.token)) {
        return respond(400, { error: 'invalid' });
      }
      if (payment && (
        payment.razorpay_order_id !== order.id ||
        !signaturesMatch(sign(`${order.id}|${payment.razorpay_payment_id}`), payment.razorpay_signature)
      )) {
        return respond(400, { error: 'invalid' });
      }

      const result = payment
        ? [paymentSchema.parse(await gateway(`payments/${payment.razorpay_payment_id}`))]
        : z.object({ items: z.array(paymentSchema) }).parse(await gateway(`orders/${order.id}/payments`)).items;
      const matches = result.filter((item) =>
        item.order_id === order.id && item.amount === order.amount && item.currency === 'INR',
      );
      const captured = matches.find((item) => item.status === 'captured');
      if (captured) return respond(200, { status: 'paid', paymentId: captured.id });
      if (payment || matches.some((item) => ['created', 'authorized'].includes(item.status))) {
        return respond(200, { status: 'pending' });
      }
      return respond(200, { status: 'unpaid' });
    } catch {
      return respond(502, { error: 'gateway' });
    }
  };
}

export default createStoreCheckoutHandler(process.env);
