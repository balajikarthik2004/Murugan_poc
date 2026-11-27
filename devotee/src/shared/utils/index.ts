/**
 * Azhagan Murugan Temple — shared utilities.
 * Mirrored byte-for-byte between devotee/src/shared and admin/src/shared.
 */

import type { DensityLevel, Zone } from '../types';

/* ----------------------------------------------------------------- Random */

/**
 * Deterministic pseudo-random generator (mulberry32).
 * Seeded so that both portals generate the identical mock dataset.
 */
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick<T>(rng: () => number, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length)];
}

export function randomInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

/* ------------------------------------------------------------- Formatting */

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/** Formats a number as Indian-grouped rupees, e.g. 100000 -> "₹1,00,000". */
export function formatINR(amount: number): string {
  return inrFormatter.format(amount);
}

/** Compact Indian currency: 2865000 -> "₹28.65 L", 40000000 -> "₹4 Cr". */
export function formatINRCompact(amount: number): string {
  if (amount >= 10000000) {
    const cr = amount / 10000000;
    return `₹${cr % 1 === 0 ? cr.toFixed(0) : cr.toFixed(2)} Cr`;
  }
  if (amount >= 100000) {
    const lakh = amount / 100000;
    return `₹${lakh % 1 === 0 ? lakh.toFixed(0) : lakh.toFixed(2)} L`;
  }
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount}`;
}

const numberFormatter = new Intl.NumberFormat('en-IN');

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

/** Masks a phone number for public display: "+91 98765 43210" -> "+91 98765 4****". */
export function maskPhone(phone: string): string {
  return phone.replace(/(\d{4})$/, '****');
}

export function formatClock(date: Date): string {
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

/** "14:30" -> "2:30 PM" */
export function to12Hour(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, '0')} ${suffix}`;
}

/* ---------------------------------------------------------------- Density */

export function densityFromOccupancy(pct: number, thresholds: Zone['thresholds']): DensityLevel {
  if (pct >= thresholds.red) return 'critical';
  if (pct >= thresholds.orange) return 'high';
  if (pct >= thresholds.yellow) return 'moderate';
  return 'low';
}

export function occupancyPct(zone: Zone): number {
  return zone.maxCapacity === 0 ? 0 : zone.currentCount / zone.maxCapacity;
}

/** Minutes needed to clear a zone at its normal throughput. */
export function timeToClearMin(zone: Zone): number {
  if (zone.throughputPerMin <= 0) return 0;
  return Math.ceil(zone.currentCount / zone.throughputPerMin);
}

/**
 * Overall temple density, weighted towards the darshan path rather than parking.
 */
export function overallDensity(zones: Zone[]): DensityLevel {
  const path = zones.filter((z) => z.id !== 'parking');
  if (path.length === 0) return 'low';
  const worst = path.reduce((acc, z) => {
    const rank = densityRank(z.densityLevel);
    return rank > acc ? rank : acc;
  }, 0);
  const avg =
    path.reduce((sum, z) => sum + densityRank(z.densityLevel), 0) / path.length;
  // The worst zone matters, but a single hot zone should not paint the whole
  // temple critical — blend worst and average.
  const blended = Math.round(worst * 0.6 + avg * 0.4);
  return rankToDensity(blended);
}

export function densityRank(level: DensityLevel): number {
  return { low: 0, moderate: 1, high: 2, critical: 3 }[level];
}

export function rankToDensity(rank: number): DensityLevel {
  return (['low', 'moderate', 'high', 'critical'] as const)[
    Math.max(0, Math.min(3, rank))
  ];
}

/* ------------------------------------------------------- Crowd simulation */

/**
 * Baseline crowd factor (0..1) for a given hour of day.
 * Peaks at 10:00 and 18:00, troughs at 14:00 — matching observed temple patterns.
 */
export function hourlyCrowdFactor(hour: number, minute = 0): number {
  const t = hour + minute / 60;
  // Temple is closed 12:30-16:00 and 21:00-05:30.
  if (t < 5.5 || (t > 12.5 && t < 16) || t >= 21) return 0.04;
  const morningPeak = Math.exp(-Math.pow(t - 10, 2) / 4.5);
  const eveningPeak = Math.exp(-Math.pow(t - 18.5, 2) / 3.2);
  const base = 0.18;
  return Math.min(1, base + morningPeak * 0.72 + eveningPeak * 0.85);
}

/** Weekend and Bangalore-visitor uplift. */
export function dayOfWeekFactor(day: number): number {
  // 0 = Sunday ... 6 = Saturday
  return [1.45, 0.92, 0.95, 1.0, 1.05, 1.0, 1.35][day];
}

/* -------------------------------------------------------------- Date bits */

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function daysBetween(a: Date, b: Date): number {
  return Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / 86400000);
}

/* --------------------------------------------------------------- Identity */

export function tokenNumber(date: Date, serial: number): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `AMT-${y}-${m}${d}-${String(serial).padStart(4, '0')}`;
}

export function receiptNumber(prefix: string, date: Date, serial: number): string {
  const y = date.getFullYear();
  return `${prefix}/${y}/${String(serial).padStart(5, '0')}`;
}
