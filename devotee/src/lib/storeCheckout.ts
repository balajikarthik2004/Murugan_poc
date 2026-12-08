import type { CartLine, Fulfilment } from '@shared/index';

export interface StoreOrder {
  id: string;
  amount: number;
  currency: 'INR';
  key: string;
  token: string;
}

export type OrderStatus =
  | { status: 'paid'; paymentId: string }
  | { status: 'pending' | 'unpaid' };

interface PaymentResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface CheckoutOptions {
  key: string;
  order_id: string;
  amount: number;
  currency: 'INR';
  name: string;
  theme: { color: string };
  handler: (payment: PaymentResponse) => void;
  modal: { ondismiss: () => void };
}

type CheckoutConstructor = new (options: CheckoutOptions) => {
  open: () => void;
  on: (event: 'payment.failed', handler: () => void) => void;
};

const checkoutWindow = window as Window & { Razorpay?: CheckoutConstructor };
let checkoutScript: Promise<CheckoutConstructor> | undefined;

function loadCheckout() {
  if (checkoutWindow.Razorpay) return Promise.resolve(checkoutWindow.Razorpay);
  checkoutScript ??= new Promise<CheckoutConstructor>((resolve, reject) => {
    const script = document.createElement('script');
    const fail = () => {
      window.clearTimeout(timeout);
      script.remove();
      reject(new Error('checkoutLoad'));
    };
    const timeout = window.setTimeout(fail, 10000);
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => {
      window.clearTimeout(timeout);
      if (checkoutWindow.Razorpay) resolve(checkoutWindow.Razorpay);
      else fail();
    };
    script.onerror = fail;
    document.head.appendChild(script);
  }).catch((error) => {
    checkoutScript = undefined;
    throw error;
  });
  return checkoutScript;
}

async function request<T>(body: object): Promise<T> {
  const response = await fetch('/api/store-checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(response.status === 503 ? 'unavailable' : 'gateway');
  return response.json();
}

export function createStoreOrder(lines: CartLine[], fulfilment: Fulfilment) {
  return request<StoreOrder>({ action: 'create', lines, fulfilment });
}

export function getOrderStatus(order: StoreOrder, payment?: PaymentResponse) {
  const { id, amount, token } = order;
  return request<OrderStatus>({ action: 'status', order: { id, amount, token }, payment });
}

type CheckoutResult = { payment: PaymentResponse } | { message: 'cancelled' | 'failed' };

export async function openStoreCheckout(order: StoreOrder) {
  const Razorpay = await loadCheckout();
  return new Promise<CheckoutResult>((resolve) => {
    let failed = false;
    const checkout = new Razorpay({
      key: order.key,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      name: 'Azhagan Murugan Temple',
      theme: { color: '#0B3026' },
      handler: (payment) => resolve({ payment }),
      modal: { ondismiss: () => resolve({ message: failed ? 'failed' : 'cancelled' }) },
    });
    checkout.on('payment.failed', () => { failed = true; });
    checkout.open();
  });
}
