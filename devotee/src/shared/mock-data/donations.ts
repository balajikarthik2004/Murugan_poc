import { NAKSHATRAMS, SEVAS } from '../constants';
import type {
  Donation,
  DonationType,
  PaymentMethod,
  SevaBooking,
  SevaStatus,
  SeriesPoint,
} from '../types';
import { createRng, pick, randomInt, receiptNumber, startOfDay } from '../utils';
import { crowdMultiplierForDay } from './events';
import {
  CITIES,
  FEMALE_FIRST_NAMES,
  GOTHRAMS,
  MALE_FIRST_NAMES,
  PRIESTS,
  SURNAME_INITIALS,
  fullName,
  phoneNumber,
} from './names';

const DONATION_TYPES: DonationType[] = [
  'hundi', 'hundi', 'hundi', 'seva', 'seva', 'annadanam', 'annadanam',
  'construction', 'construction', 'education', 'general',
];

const PAYMENT_METHODS: PaymentMethod[] = ['upi', 'upi', 'upi', 'online', 'online', 'cash', 'cash', 'cheque'];

/** Typical amounts by donation type — construction donations run much larger. */
const AMOUNT_BANDS: Record<DonationType, number[]> = {
  hundi: [101, 251, 501, 1001, 2001],
  seva: [100, 250, 300, 500, 750, 1500, 5000],
  annadanam: [1001, 2501, 5001, 11001, 21000],
  construction: [5001, 11001, 25001, 51000, 101000, 251000],
  education: [1001, 2501, 5001, 10001, 25000],
  general: [101, 501, 1001, 5001],
};

const DONATION_SEED = 20260615;

/**
 * Donations per day.
 *
 * The first cut drew 240 donations at random across six months, which left
 * roughly one per day — so "Revenue today" could read ₹100 on a day the temple
 * had 70 people on the premises. Volume is now generated per day and scaled by
 * the same weekday and festival factors that drive footfall, so the money and
 * the crowd tell the same story, and festival days visibly spike.
 */
const DONATION_DAYS = 183;
const BASE_DONATIONS_PER_DAY = 22;

export const DONATIONS: Donation[] = (() => {
  const rng = createRng(DONATION_SEED);
  const out: Donation[] = [];
  const today = startOfDay(new Date());
  let serial = 0;

  for (let daysAgo = 0; daysAgo <= DONATION_DAYS; daysAgo += 1) {
    const day = new Date(today);
    day.setDate(day.getDate() - daysAgo);

    // Weekends draw Bangalore visitors; festivals draw everyone.
    const weekend = day.getDay() === 0 || day.getDay() === 6;
    const factor = (weekend ? 1.7 : 1) * crowdMultiplierForDay(day);
    // Today is still in progress, so it only has part of a day's giving.
    const partial = daysAgo === 0 ? partOfDayElapsed() : 1;
    const count = Math.max(
      1,
      Math.round(BASE_DONATIONS_PER_DAY * factor * partial * (0.75 + rng() * 0.5)),
    );

    for (let n = 0; n < count; n += 1) {
      const date = new Date(day);
      date.setHours(randomInt(rng, 6, 20), randomInt(rng, 0, 59), 0, 0);

      const type = pick(rng, DONATION_TYPES);
      const amount = pick(rng, AMOUNT_BANDS[type]);
      const isMale = rng() > 0.42;
      const first = pick(rng, isMale ? MALE_FIRST_NAMES : FEMALE_FIRST_NAMES);
      const initial = pick(rng, SURNAME_INITIALS);
      const is80G = amount >= 1000 && rng() > 0.35;

      serial += 1;
      out.push({
        id: `don-${serial}`,
        donorName: fullName(first, initial),
        phone: phoneNumber(rng),
        email: rng() > 0.55 ? `${first.toLowerCase()}${randomInt(rng, 10, 99)}@gmail.com` : undefined,
        amount,
        type,
        paymentMethod: pick(rng, PAYMENT_METHODS),
        receiptNumber: receiptNumber('AMT', date, serial),
        is80G,
        panNumber: is80G ? `${randomPan(rng)}` : undefined,
        date,
        city: pick(rng, CITIES),
      });
    }
  }

  return out.sort((a, b) => b.date.getTime() - a.date.getTime());
})();

/** Fraction of the temple's giving day (06:00–21:00) that has already passed. */
function partOfDayElapsed(): number {
  const now = new Date();
  const hours = now.getHours() + now.getMinutes() / 60;
  if (hours <= 6) return 0.04;
  if (hours >= 21) return 1;
  return Math.max(0.08, (hours - 6) / 15);
}

function randomPan(rng: () => number): string {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let out = '';
  for (let i = 0; i < 5; i += 1) out += letters[Math.floor(rng() * 26)];
  out += String(randomInt(rng, 1000, 9999));
  out += letters[Math.floor(rng() * 26)];
  return out;
}

export function donationsOnDay(date: Date): Donation[] {
  const day = startOfDay(date).getTime();
  return DONATIONS.filter((d) => startOfDay(d.date).getTime() === day);
}

export function totalDonations(list: Donation[] = DONATIONS): number {
  return list.reduce((sum, d) => sum + d.amount, 0);
}

/** Revenue by donation type, for the admin pie/bar charts. */
export function revenueByType(list: Donation[] = DONATIONS): SeriesPoint[] {
  const totals = new Map<DonationType, number>();
  for (const d of list) totals.set(d.type, (totals.get(d.type) ?? 0) + d.amount);
  return [...totals.entries()]
    .map(([type, value]) => ({ label: labelForType(type), value }))
    .sort((a, b) => b.value - a.value);
}

export function labelForType(type: DonationType): string {
  return {
    hundi: 'Hundi',
    seva: 'Seva',
    annadanam: 'Annadanam',
    construction: 'Construction',
    education: 'Education',
    general: 'General',
  }[type];
}

/** Daily revenue series for the last `days` days. */
export function revenueHistory(days: number, endDate: Date = new Date()): SeriesPoint[] {
  const points: SeriesPoint[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const day = new Date(endDate);
    day.setDate(day.getDate() - i);
    const total = totalDonations(donationsOnDay(day));
    points.push({
      label: day.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      value: total,
    });
  }
  return points;
}

/** Monthly revenue for the last 6 months. */
export function revenueByMonth(): SeriesPoint[] {
  const buckets = new Map<string, number>();
  for (const d of DONATIONS) {
    const key = d.date.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
    buckets.set(key, (buckets.get(key) ?? 0) + d.amount);
  }
  return [...buckets.entries()].reverse().map(([label, value]) => ({ label, value }));
}

/** How many distinct devotees have given to one cause. */
export function supporterCountForType(type: DonationType): number {
  const phones = new Set<string>();
  for (const d of DONATIONS) if (d.type === type) phones.add(d.phone);
  return phones.size;
}

/**
 * The newest gifts to one cause, for the supporters list on the donate page.
 *
 * Only the first name is kept: the wall is there to show that others are
 * giving, not to publish anybody's details.
 */
export function recentSupportersForType(
  type: DonationType,
  limit = 6,
): Array<{ id: string; name: string; amount: number; date: Date; city?: string }> {
  const out: Array<{ id: string; name: string; amount: number; date: Date; city?: string }> = [];
  for (const d of DONATIONS) {
    if (d.type !== type) continue;
    out.push({
      id: d.id,
      name: d.donorName.split(' ')[0],
      amount: d.amount,
      date: d.date,
      city: d.city,
    });
    if (out.length === limit) break;
  }
  return out;
}

/** Top donors by cumulative amount. */
export function topDonors(limit = 10) {
  const byDonor = new Map<string, { name: string; phone: string; total: number; count: number; city?: string }>();
  for (const d of DONATIONS) {
    const existing = byDonor.get(d.phone);
    if (existing) {
      existing.total += d.amount;
      existing.count += 1;
    } else {
      byDonor.set(d.phone, {
        name: d.donorName,
        phone: d.phone,
        total: d.amount,
        count: 1,
        city: d.city,
      });
    }
  }
  return [...byDonor.values()].sort((a, b) => b.total - a.total).slice(0, limit);
}

/* ---------------------------------------------------------- Seva bookings */

const SEVA_STATUSES: SevaStatus[] = ['confirmed', 'confirmed', 'confirmed', 'pending', 'completed'];

/** 120 seeded seva bookings spanning the last 60 and next 30 days. */
export const SEVA_BOOKINGS: SevaBooking[] = (() => {
  const rng = createRng(DONATION_SEED + 97);
  const out: SevaBooking[] = [];
  const today = startOfDay(new Date());

  for (let i = 0; i < 120; i += 1) {
    const offset = randomInt(rng, -60, 30);
    const date = new Date(today);
    date.setDate(date.getDate() + offset);

    const seva = pick(rng, SEVAS);
    const isMale = rng() > 0.45;
    const first = pick(rng, isMale ? MALE_FIRST_NAMES : FEMALE_FIRST_NAMES);
    const initial = pick(rng, SURNAME_INITIALS);
    const hour = randomInt(rng, 6, 19);

    out.push({
      id: `seva-${i}`,
      sevaId: seva.id,
      sevaType: seva.name,
      devotee: {
        name: fullName(first, initial),
        phone: phoneNumber(rng),
        gothram: rng() > 0.4 ? pick(rng, GOTHRAMS) : undefined,
        nakshatram: rng() > 0.3 ? pick(rng, NAKSHATRAMS) : undefined,
      },
      date,
      timeSlot: `${String(hour).padStart(2, '0')}:00`,
      amount: seva.amount,
      status: offset < 0 ? 'completed' : pick(rng, SEVA_STATUSES),
      priestAssigned: rng() > 0.25 ? pick(rng, PRIESTS) : undefined,
      receiptNumber: receiptNumber('SEVA', date, i + 1),
    });
  }
  return out.sort((a, b) => b.date.getTime() - a.date.getTime());
})();

export function sevaBookingsOnDay(date: Date): SevaBooking[] {
  const day = startOfDay(date).getTime();
  return SEVA_BOOKINGS.filter((b) => startOfDay(b.date).getTime() === day);
}

export function pendingSevaApprovals(): SevaBooking[] {
  return SEVA_BOOKINGS.filter((b) => b.status === 'pending');
}
