import { ZONE_SEED } from '../constants';
import type { CrowdSnapshot, SeriesPoint, Zone } from '../types';
import {
  createRng,
  dayOfWeekFactor,
  densityFromOccupancy,
  hourlyCrowdFactor,
  occupancyPct,
  overallDensity,
} from '../utils';
import { crowdMultiplierForDay } from './events';

/** Simulation for the six monitored areas at Azhagan Murugan Temple. */

/** Share of the temple's live population that each zone typically holds. */
const ZONE_SHARE: Record<string, number> = {
  'entry-gate': 0.22,
  'hilltop-steps': 0.16,
  'queue-corridor': 0.3,
  sanctum: 0.07,
  pradakshina: 0.15,
  'annadanam-hall': 0.1,
};

/** Peak simultaneous occupancy of the whole temple on an ordinary day. */
const BASE_PEAK_POPULATION = 340;
const CAPACITY = ZONE_SEED.reduce((sum, zone) => sum + zone.maxCapacity, 0);
const PEAK_LIMIT = Math.round(CAPACITY * 0.75);

let drift = 0;
let driftTarget = 0;
let tickCount = 0;

/** Smoothly wandering noise so the numbers breathe instead of jumping. */
function updateDrift(rng: () => number): number {
  tickCount += 1;
  if (tickCount % 6 === 0) {
    driftTarget = (rng() - 0.5) * 0.18;
  }
  drift += (driftTarget - drift) * 0.25;
  return drift;
}

export function totalPopulationAt(date: Date, noise = 0): number {
  const factor = hourlyCrowdFactor(date.getHours(), date.getMinutes());
  const dow = dayOfWeekFactor(date.getDay());
  const festival = crowdMultiplierForDay(date);
  const raw = BASE_PEAK_POPULATION * factor * dow * festival * (1 + noise);
  return Math.max(0, Math.min(PEAK_LIMIT, Math.round(raw)));
}

/**
 * Builds a full zone-by-zone snapshot for a moment in time.
 * `gateState` lets the admin gate controls visibly throttle a zone.
 */
export function buildSnapshot(
  date: Date = new Date(),
  gateState: Record<string, boolean> = {},
): CrowdSnapshot {
  const rng = createRng(Math.floor(date.getTime() / 10000));
  const noise = updateDrift(rng);
  const total = totalPopulationAt(date, noise);

  const zones: Zone[] = ZONE_SEED.map((seed) => {
    const gateOpen = gateState[seed.id] ?? seed.gateOpen;
    const share = ZONE_SHARE[seed.id] ?? 0.1;
    const jitter = 0.88 + rng() * 0.24;
    // A closed gate holds devotees back: the zone behind it fills, this one drains.
    const gateFactor = gateOpen ? 1 : 0.35;
    const count = Math.min(
      Math.round(total * share * jitter * gateFactor),
      Math.round(seed.maxCapacity * 1.08),
    );
    const zone: Zone = {
      ...seed,
      currentCount: count,
      gateOpen,
      densityLevel: 'low',
    };
    zone.densityLevel = densityFromOccupancy(occupancyPct(zone), zone.thresholds);
    return zone;
  });

  const darshanPath = zones.filter((z) => z.id !== 'annadanam-hall');
  const queued = darshanPath.reduce((sum, z) => sum + z.currentCount, 0);
  const sanctum = zones.find((z) => z.id === 'sanctum');
  const throughput = sanctum?.throughputPerMin ?? 10;

  return {
    takenAt: date,
    totalCount: zones.reduce((sum, z) => sum + z.currentCount, 0),
    overallDensity: overallDensity(zones),
    estimatedWaitMin: Math.max(2, Math.round(queued / throughput)),
    zones,
  };
}

/** Hourly footfall curve for a given day — used by charts on both portals. */
export function dailyCurve(date: Date): SeriesPoint[] {
  const points: SeriesPoint[] = [];
  for (let hour = 5; hour <= 21; hour += 1) {
    const at = new Date(date);
    at.setHours(hour, 0, 0, 0);
    points.push({
      label: `${String(hour).padStart(2, '0')}:00`,
      value: totalPopulationAt(at),
    });
  }
  return points;
}

/**
 * Cumulative footfall for a day (entries, not simultaneous occupancy).
 * Estimate entries from increases in occupancy and background turnover.
 */
export function dailyFootfall(date: Date): number {
  // Count the first arrivals and each subsequent rise, plus turnover during steady periods.
  const curve = dailyCurve(date);
  return curve.reduce((sum, { value }, i) => {
    const previous = curve[i - 1]?.value ?? 0;
    return sum + Math.max(0, value - previous) + Math.round(Math.min(value, previous) * 0.015);
  }, 0);
}

/** Footfall history for the last `days` days, newest last. */
export function footfallHistory(days: number, endDate: Date = new Date()): SeriesPoint[] {
  const points: SeriesPoint[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const day = new Date(endDate);
    day.setDate(day.getDate() - i);
    points.push({
      label: day.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      value: dailyFootfall(day),
    });
  }
  return points;
}

/** Best times to visit today — the quietest open hours. */
export function bestTimesToVisit(date: Date = new Date()): SeriesPoint[] {
  return dailyCurve(date)
    .filter((p) => p.value > 50)
    .sort((a, b) => a.value - b.value)
    .slice(0, 3);
}

/**
 * Next-hour and next-day crowd prediction.
 * Blends the baseline curve with booked-token pressure and the festival calendar.
 */
export function predictCrowd(
  date: Date = new Date(),
  bookedNextHour = 0,
): { nextHour: number; nextDay: number; confidence: number } {
  const nextHourAt = new Date(date.getTime() + 3600000);
  const nextDayAt = new Date(date.getTime() + 86400000);
  const baseNextHour = totalPopulationAt(nextHourAt);
  const tokenPressure = Math.round(bookedNextHour * 0.65);
  return {
    nextHour: Math.min(CAPACITY, baseNextHour + tokenPressure),
    nextDay: dailyFootfall(nextDayAt),
    // Confidence is lower on festival days, where behaviour is harder to model.
    confidence: crowdMultiplierForDay(nextDayAt) > 1.5 ? 74 : 91,
  };
}
