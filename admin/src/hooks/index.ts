import { useEffect, useMemo, useState } from 'react';
import { useCrowdStore } from '@/store/crowdStore';

/** Subscribes to the live crowd simulation while the component is mounted. */
export function useLiveCrowd() {
  const snapshot = useCrowdStore((s) => s.snapshot);
  const previousTotal = useCrowdStore((s) => s.previousTotal);
  const isLive = useCrowdStore((s) => s.isLive);
  const start = useCrowdStore((s) => s.start);
  const stop = useCrowdStore((s) => s.stop);

  useEffect(() => {
    start();
    return stop;
  }, [start, stop]);

  const trend: 'rising' | 'falling' | 'steady' = useMemo(() => {
    if (previousTotal === 0) return 'steady';
    const delta = snapshot.totalCount - previousTotal;
    if (Math.abs(delta) < snapshot.totalCount * 0.02) return 'steady';
    return delta > 0 ? 'rising' : 'falling';
  }, [snapshot.totalCount, previousTotal]);

  return { snapshot, trend, isLive };
}

/** A clock that ticks every second — for the topbar and CCTV timestamps. */
export function useClock(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

/** Re-renders on an interval — used to drift the simulated AI overlays. */
export function useTick(ms = 3000): number {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), ms);
    return () => clearInterval(id);
  }, [ms]);
  return tick;
}

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia(query).matches,
  );
  useEffect(() => {
    const list = window.matchMedia(query);
    const onChange = (event: MediaQueryListEvent) => setMatches(event.matches);
    setMatches(list.matches);
    list.addEventListener('change', onChange);
    return () => list.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}
