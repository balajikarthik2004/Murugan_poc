import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  FREE_POSTAGE_ABOVE,
  POSTAGE_FLAT,
  productById,
  type StoreProduct,
} from '@shared/index';

export type Fulfilment = 'collect' | 'post';

export interface CartLine {
  productId: string;
  quantity: number;
}

interface CartState {
  lines: CartLine[];
  fulfilment: Fulfilment;
  add: (productId: string, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
  setFulfilment: (value: Fulfilment) => void;
}

/**
 * The temple-store basket.
 *
 * Persisted to localStorage so a devotee who closes the tab mid-browse still
 * finds the prasadam box waiting. The basket holds ids and counts only —
 * prices are always read back from the catalogue, never trusted from storage.
 */
export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      fulfilment: 'collect',

      add: (productId, quantity = 1) =>
        set((state) => {
          const existing = state.lines.find((l) => l.productId === productId);
          if (existing) {
            return {
              lines: state.lines.map((l) =>
                l.productId === productId
                  ? { ...l, quantity: Math.min(9, l.quantity + quantity) }
                  : l,
              ),
            };
          }
          return { lines: [...state.lines, { productId, quantity }] };
        }),

      setQuantity: (productId, quantity) =>
        set((state) => ({
          lines:
            quantity <= 0
              ? state.lines.filter((l) => l.productId !== productId)
              : state.lines.map((l) =>
                  l.productId === productId ? { ...l, quantity: Math.min(9, quantity) } : l,
                ),
        })),

      remove: (productId) =>
        set((state) => ({ lines: state.lines.filter((l) => l.productId !== productId) })),

      clear: () => set({ lines: [] }),

      setFulfilment: (fulfilment) => set({ fulfilment }),
    }),
    { name: 'amt.cart' },
  ),
);

export interface ResolvedLine extends CartLine {
  product: StoreProduct;
  lineTotal: number;
}

/** Joins basket lines to the catalogue and works out what is owed. */
export function resolveCart(lines: CartLine[], fulfilment: Fulfilment) {
  const resolved: ResolvedLine[] = lines.flatMap((line) => {
    const product = productById(line.productId);
    if (!product) return [];
    return [{ ...line, product, lineTotal: product.price * line.quantity }];
  });

  const subtotal = resolved.reduce((sum, l) => sum + l.lineTotal, 0);
  const postage =
    fulfilment === 'collect' || subtotal === 0 || subtotal >= FREE_POSTAGE_ABOVE ? 0 : POSTAGE_FLAT;

  return {
    lines: resolved,
    subtotal,
    postage,
    total: subtotal + postage,
    count: resolved.reduce((sum, l) => sum + l.quantity, 0),
  };
}
