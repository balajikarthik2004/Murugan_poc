import { DARSHAN_OPTIONS, SLOT_DEFINITIONS, type DarshanKind } from '../constants';
import type { DarshanToken, TimeSlot, TokenPriority, TokenStatus } from '../types';
import { createRng, pick, randomInt, startOfDay, to12Hour, tokenNumber } from '../utils';
import { crowdMultiplierForDay } from './events';
import {
  FEMALE_FIRST_NAMES,
  MALE_FIRST_NAMES,
  SURNAME_INITIALS,
  fullName,
  phoneNumber,
} from './names';

const PRIORITIES: TokenPriority[] = [
  'regular', 'regular', 'regular', 'regular', 'regular', 'regular',
  'regular', 'regular', 'senior', 'senior', 'differently-abled', 'vip',
];

function seedFor(date: Date): number {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

/** Time slots for a day, with booking pressure scaled by the festival calendar. */
export function slotsForDay(date: Date): TimeSlot[] {
  const rng = createRng(seedFor(date) + 7);
  const multiplier = crowdMultiplierForDay(date);
  const isFestival = multiplier > 1.4;

  return SLOT_DEFINITIONS.map((def, index) => {
    const capacity = Math.round(def.capacity * (isFestival ? 1.4 : 1));
    const hour = Number(def.start.split(':')[0]);
    // Morning darshan and the Deeparadhanai slot fill first.
    const demand =
      hour <= 8 ? 0.92 : hour <= 11 ? 0.78 : hour >= 18 && hour < 19 ? 0.95 : 0.6;
    const fillRate = Math.min(1, demand * (0.75 + rng() * 0.3) * Math.min(multiplier, 1.6));
    return {
      id: `slot-${seedFor(date)}-${index}`,
      startTime: def.start,
      endTime: def.end,
      maxCapacity: capacity,
      bookedCount: Math.round(capacity * fillRate),
      isBlocked: false,
      specialLabel: 'label' in def ? def.label : isFestival ? 'Festival Special' : undefined,
    };
  });
}

/** Combine the underlying capacity intervals into the advertised booking windows. */
export function darshanSlots(kind: DarshanKind, intervals: TimeSlot[]): TimeSlot[] {
  return DARSHAN_OPTIONS[kind].hours.map(({ open, close }) => {
    const parts = intervals.filter(s => s.startTime >= open && s.endTime <= close && !s.isBlocked);
    return {
      id: kind + '-' + open + '-' + parts[0]?.id,
      startTime: open,
      endTime: close,
      maxCapacity: parts.reduce((sum, s) => sum + s.maxCapacity, 0),
      bookedCount: parts.reduce((sum, s) => sum + s.bookedCount, 0),
      isBlocked: parts.length === 0,
    };
  });
}

/** Label a slot for display: "10:00 AM - 11:00 AM". */
export function slotLabel(slot: TimeSlot): string {
  return `${to12Hour(slot.startTime)} - ${to12Hour(slot.endTime)}`;
}

/** Generates the day's issued tokens — 50-100 on an ordinary day, more on festivals. */
export function tokensForDay(date: Date): DarshanToken[] {
  const rng = createRng(seedFor(date) + 31);
  const slots = slotsForDay(date);
  const multiplier = crowdMultiplierForDay(date);
  const count = Math.round(randomInt(rng, 50, 100) * Math.min(multiplier, 2.4));
  const now = new Date();
  const isToday = startOfDay(date).getTime() === startOfDay(now).getTime();
  const isPast = startOfDay(date).getTime() < startOfDay(now).getTime();

  const tokens: DarshanToken[] = [];
  for (let i = 0; i < count; i += 1) {
    const isMale = rng() > 0.45;
    const first = pick(rng, isMale ? MALE_FIRST_NAMES : FEMALE_FIRST_NAMES);
    const initial = pick(rng, SURNAME_INITIALS);
    const slot = pick(rng, slots);
    const bookedAt = new Date(date);
    bookedAt.setHours(randomInt(rng, 6, 20), randomInt(rng, 0, 59), 0, 0);
    bookedAt.setDate(bookedAt.getDate() - randomInt(rng, 0, 3));

    const slotHour = Number(slot.startTime.split(':')[0]);
    let status: TokenStatus;
    if (isPast) {
      status = rng() > 0.12 ? 'completed' : rng() > 0.5 ? 'expired' : 'cancelled';
    } else if (isToday) {
      if (slotHour < now.getHours() - 1) status = rng() > 0.15 ? 'completed' : 'expired';
      else if (slotHour <= now.getHours()) status = rng() > 0.4 ? 'checked-in' : 'booked';
      else status = rng() > 0.05 ? 'booked' : 'cancelled';
    } else {
      status = rng() > 0.04 ? 'booked' : 'cancelled';
    }

    const token: DarshanToken = {
      id: `tok-${seedFor(date)}-${i}`,
      tokenNumber: tokenNumber(date, i + 1),
      devotee: {
        name: fullName(first, initial),
        phone: phoneNumber(rng),
        count: randomInt(rng, 1, 6),
      },
      slotId: slot.id,
      slotTime: slotLabel(slot),
      status,
      qrCode: `AMT|${tokenNumber(date, i + 1)}|${slot.id}`,
      bookedAt,
      priority: pick(rng, PRIORITIES),
    };
    if (status === 'checked-in' || status === 'completed') {
      const checkedIn = new Date(date);
      checkedIn.setHours(slotHour, randomInt(rng, 0, 55), 0, 0);
      token.checkedInAt = checkedIn;
    }
    if (status === 'booked' || status === 'checked-in') {
      token.queuePosition = randomInt(rng, 1, 180);
    }
    tokens.push(token);
  }
  return tokens;
}

/** Issued vs redeemed series for the last `days` days. */
export function tokenHistory(days: number, endDate: Date = new Date()) {
  const points = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const day = new Date(endDate);
    day.setDate(day.getDate() - i);
    const tokens = tokensForDay(day);
    points.push({
      label: day.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      value: tokens.length,
      secondary: tokens.filter((t) => t.status === 'completed' || t.status === 'checked-in')
        .length,
    });
  }
  return points;
}

/** Live queue lines at the temple, derived from today's checked-in tokens. */
export function queueLines(date: Date = new Date()) {
  const tokens = tokensForDay(date).filter((t) => t.status === 'checked-in');
  const lines = [
    { id: 'free', name: 'Free Darshan', nameTA: 'இலவச தரிசனம்', share: 0.58 },
    { id: 'paid', name: '₹101 Queue', nameTA: '₹101 வரிசை', share: 0.24 },
    { id: 'priority', name: 'Senior / Differently-abled', nameTA: 'முன்னுரிமை வரிசை', share: 0.12 },
    { id: 'vip', name: 'VIP Darshan', nameTA: 'விஐபி தரிசனம்', share: 0.06 },
  ];
  const totalWaiting = tokens.reduce((sum, t) => sum + t.devotee.count, 0);
  return lines.map((line) => {
    const waiting = Math.round(totalWaiting * line.share);
    const throughput = line.id === 'vip' ? 28 : line.id === 'priority' ? 22 : 45;
    return {
      ...line,
      waiting,
      throughputPerHour: throughput * 60,
      avgWaitMin: Math.max(1, Math.round(waiting / throughput)),
    };
  });
}

/** Creates a freshly booked token for the devotee-side booking flow. */
export function createToken(input: {
  name: string;
  phone: string;
  count: number;
  slot: TimeSlot;
  darshanKind: DarshanKind;
  priority: TokenPriority;
  date: Date;
}): DarshanToken {
  const rng = createRng(Date.now());
  const serial = randomInt(rng, 1, 9999);
  const number = tokenNumber(input.date, serial);
  return {
    id: `tok-live-${Date.now()}`,
    tokenNumber: number,
    devotee: { name: input.name, phone: input.phone, count: input.count },
    darshanKind: input.darshanKind,
    slotId: input.slot.id,
    slotTime: slotLabel(input.slot),
    status: 'booked',
    qrCode: `AMT|${number}|${input.slot.id}`,
    bookedAt: new Date(),
    priority: input.priority,
    queuePosition: randomInt(rng, 12, 140),
  };
}
