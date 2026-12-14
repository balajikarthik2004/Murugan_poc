import { create } from 'zustand';
import { toast } from 'sonner';
import type { CrowdAlert, CrowdSnapshot, Zone } from '@shared/index';
import { ZONE_SEED, densityFromOccupancy, occupancyPct } from '@shared/index';
import { getSnapshot } from '@/lib/services';

interface CrowdState {
  snapshot: CrowdSnapshot;
  previousTotal: number;
  /** Zone id -> gate open. Overrides the seeded gate state. */
  gates: Record<string, boolean>;
  /** Zone id -> custom thresholds. */
  thresholds: Record<string, Zone['thresholds']>;
  liveAlerts: CrowdAlert[];
  resolvedSeeded: Set<string>;
  acknowledge: (id: string) => void;
  lockdown: boolean;
  isLive: boolean;

  refresh: () => void;
  start: () => void;
  stop: () => void;
  setGate: (zoneId: string, open: boolean) => void;
  setThresholds: (zoneId: string, thresholds: Zone['thresholds']) => void;
  setLockdown: (on: boolean) => void;
  resolveAlert: (id: string, by: string) => void;
}

const TICK_MS = 3000;
let timer: ReturnType<typeof setInterval> | null = null;
let subscribers = 0;

/** Zones already alerting, so a sustained breach does not spam the feed. */
const alerting = new Map<string, 'yellow' | 'orange' | 'red'>();

const initialGates = Object.fromEntries(ZONE_SEED.map((z) => [z.id, z.gateOpen]));
const initialThresholds = Object.fromEntries(ZONE_SEED.map((z) => [z.id, z.thresholds]));

function applyThresholds(
  snapshot: CrowdSnapshot,
  overrides: Record<string, Zone['thresholds']>,
): CrowdSnapshot {
  const zones = snapshot.zones.map((zone) => {
    const thresholds = overrides[zone.id] ?? zone.thresholds;
    const next: Zone = { ...zone, thresholds };
    next.densityLevel = densityFromOccupancy(occupancyPct(next), thresholds);
    return next;
  });
  return { ...snapshot, zones };
}

/** Raises an alert when a zone newly crosses a threshold band. */
function detectAlerts(snapshot: CrowdSnapshot): CrowdAlert[] {
  const raised: CrowdAlert[] = [];

  for (const zone of snapshot.zones) {
    const pct = occupancyPct(zone);
    let level: 'yellow' | 'orange' | 'red' | null = null;
    if (pct >= zone.thresholds.red) level = 'red';
    else if (pct >= zone.thresholds.orange) level = 'orange';
    else if (pct >= zone.thresholds.yellow) level = 'yellow';

    const previous = alerting.get(zone.id);

    if (!level) {
      alerting.delete(zone.id);
      continue;
    }
    if (previous === level) continue;

    alerting.set(zone.id, level);
    raised.push({
      id: `alert-live-${zone.id}-${Date.now()}`,
      zoneId: zone.id,
      zoneName: zone.name,
      level,
      message:
        level === 'red'
          ? `${zone.name} at critical density — hold entry and deploy marshals`
          : level === 'orange'
            ? `${zone.name} heavily congested — consider diverting arrivals`
            : `${zone.name} approaching capacity — monitor closely`,
      occupancyPct: Math.round(pct * 100),
      triggeredAt: new Date(),
    });
  }

  return raised;
}

export const useCrowdStore = create<CrowdState>((set, get) => ({
  snapshot: getSnapshot(new Date(), initialGates),
  previousTotal: 0,
  gates: initialGates,
  thresholds: initialThresholds,
  refresh: () =>
    set((state) => ({
      snapshot: applyThresholds(getSnapshot(new Date(), state.gates), state.thresholds),
    })),
  liveAlerts: [],
  resolvedSeeded: new Set(),
  acknowledge: (id) => set((state) => ({ resolvedSeeded: new Set(state.resolvedSeeded).add(id) })),
  lockdown: false,
  isLive: false,

  start: () => {
    subscribers += 1;
    if (timer) return;
    set({ isLive: true });
    timer = setInterval(() => {
      const { gates, thresholds, snapshot: prev, liveAlerts } = get();
      const fresh = applyThresholds(getSnapshot(new Date(), gates), thresholds);
      const raised = detectAlerts(fresh);

      for (const alert of raised) {
        if (alert.level === 'red') toast.error(alert.message);
        else if (alert.level === 'orange') toast.warning(alert.message);
        else toast.info(alert.message);
      }

      set({
        snapshot: fresh,
        previousTotal: prev.totalCount,
        liveAlerts: [...raised, ...liveAlerts].slice(0, 40),
      });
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

  setGate: (zoneId, open) => {
    const gates = { ...get().gates, [zoneId]: open };
    set({
      gates,
      snapshot: applyThresholds(getSnapshot(new Date(), gates), get().thresholds),
    });
  },

  setThresholds: (zoneId, thresholds) => {
    const next = { ...get().thresholds, [zoneId]: thresholds };
    set({
      thresholds: next,
      snapshot: applyThresholds(get().snapshot, next),
    });
  },

  setLockdown: (on) => {
    const gates = Object.fromEntries(Object.keys(get().gates).map((id) => [id, on ? false : true]));
    set({
      lockdown: on,
      gates,
      snapshot: applyThresholds(getSnapshot(new Date(), gates), get().thresholds),
    });
  },

  resolveAlert: (id, by) =>
    set((state) => ({
      liveAlerts: state.liveAlerts.map((a) =>
        a.id === id ? { ...a, resolvedAt: new Date(), resolvedBy: by } : a,
      ),
    })),
}));
