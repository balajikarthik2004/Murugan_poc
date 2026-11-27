import { create } from 'zustand';
import type { DarshanToken, SevaBooking, Donation } from '@shared/index';

interface BookingState {
  activeToken: DarshanToken | null;
  lastSeva: SevaBooking | null;
  lastDonation: Donation | null;
  setToken: (token: DarshanToken | null) => void;
  setSeva: (seva: SevaBooking) => void;
  setDonation: (donation: Donation) => void;
}

const TOKEN_KEY = 'amt.token';

function readToken(): DarshanToken | null {
  try {
    const raw = localStorage.getItem(TOKEN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DarshanToken;
    // Dates survive JSON as strings — rehydrate them.
    return { ...parsed, bookedAt: new Date(parsed.bookedAt) };
  } catch {
    return null;
  }
}

function writeToken(token: DarshanToken | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, JSON.stringify(token));
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // The token simply will not survive a reload.
  }
}

export const useBookingStore = create<BookingState>((set) => ({
  activeToken: readToken(),
  lastSeva: null,
  lastDonation: null,

  setToken: (token) => {
    writeToken(token);
    set({ activeToken: token });
  },
  setSeva: (seva) => set({ lastSeva: seva }),
  setDonation: (donation) => set({ lastDonation: donation }),
}));
