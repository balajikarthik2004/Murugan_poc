import { create } from 'zustand';
import type { CrowdSnapshot } from '@shared/index';
import { getCrowdSnapshot } from '@/lib/services';

interface CrowdState {
  snapshot: CrowdSnapshot;
  previousTotal: number;
  isLive: boolean;
  start: () => void;
  stop: () => void;
}

const TICK_MS = 4000;
let timer: ReturnType<typeof setInterval> | null = null;
let subscribers = 0;

export const useCrowdStore = create<CrowdState>((set, get) => ({
  snapshot: getCrowdSnapshot(),
  previousTotal: 0,
  isLive: false,

  start: () => {
    subscribers += 1;
    if (timer) return;
    set({ isLive: true });
    timer = setInterval(() => {
      const previousTotal = get().snapshot.totalCount;
      set({ snapshot: getCrowdSnapshot(), previousTotal });
    }, TICK_MS);
  },

  stop: () => {
    subscribers = Math.max(0, subscribers - 1);
    if (subscribers === 0 && timer) {
      clearInterval(timer);
      timer = null;
      set({ isLive: false });
    }
  },
}));
