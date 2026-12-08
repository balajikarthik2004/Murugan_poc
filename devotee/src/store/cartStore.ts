import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { productById, STORE_MAX_QUANTITY, type CartLine, type Fulfilment } from '@shared/index';

interface CartState {
  lines: CartLine[];
  fulfilment: Fulfilment;
  add: (productId: string, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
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
          if (!productById(productId)?.inStock || !Number.isInteger(quantity) || quantity <= 0) return state;
          const existing = state.lines.find((l) => l.productId === productId);
          if (existing) {
            return {
              lines: state.lines.map((l) =>
                l.productId === productId
                  ? { ...l, quantity: Math.min(STORE_MAX_QUANTITY, l.quantity + quantity) }
                  : l,
              ),
            };
          }
          return { lines: [...state.lines, { productId, quantity: Math.min(STORE_MAX_QUANTITY, quantity) }] };
        }),

      setQuantity: (productId, quantity) =>
        set((state) => ({
          lines:
            quantity <= 0
              ? state.lines.filter((l) => l.productId !== productId)
              : state.lines.map((l) =>
                  l.productId === productId ? { ...l, quantity: Math.min(STORE_MAX_QUANTITY, quantity) } : l,
                ),
        })),

      clear: () => set({ lines: [] }),

      setFulfilment: (fulfilment) => set({ fulfilment }),
    }),
    {
      name: 'amt.cart',
      merge: (saved, current) => {
        const persisted = saved as Partial<CartState> | undefined;
        return {
          ...current,
          fulfilment: persisted?.fulfilment === 'post' ? 'post' : 'collect',
          lines: (persisted?.lines ?? []).filter((line) => productById(line.productId)?.inStock),
        };
      },
    },
  ),
);
