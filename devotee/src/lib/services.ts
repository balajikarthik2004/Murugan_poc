/**
 * Mock service layer.
 *
 * Every component reads data through this module rather than importing the
 * mock generators directly. Swapping the prototype for a real API means
 * replacing the bodies here — no component changes.
 */

import {
  DONATIONS,
  SEVA_BOOKINGS,
  annadanamForDay,
  annadanamSchedule,
  bestTimesToVisit,
  buildSnapshot,
  createToken,
  dailyCurve,
  donationsOnDay,
  eventsOnDay,
  nextEvent,
  parkingSummary,
  queueLines,
  slotsForDay,
  totalMealsServed,
  tokensForDay,
  EVENTS_BY_DATE,
  NOTIFICATIONS,
  receiptNumber,
  type CrowdSnapshot,
  DARSHAN_OPTIONS,
  darshanSlots,
  type DarshanKind,
  type DarshanToken,
  type Donation,
  type DonationType,
  type DonationFrequency,
  type PaymentMethod,
  type SevaBooking,
  type SevaDefinition,
  type TimeSlot,
  type TokenPriority,
} from '@shared/index';

/** Simulated network latency, so loading states are real in the prototype. */
const LATENCY_MS = 450;

function delay<T>(value: T, ms = LATENCY_MS): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

/* ------------------------------------------------------------------ Crowd */

export function getCrowdSnapshot(date: Date = new Date()): CrowdSnapshot {
  return buildSnapshot(date);
}

export function getCrowdSnapshotAsync(date: Date = new Date()): Promise<CrowdSnapshot> {
  return delay(buildSnapshot(date));
}

export function getDailyCurve(date: Date = new Date()) {
  return dailyCurve(date);
}

export function getBestTimes(date: Date = new Date()) {
  return bestTimesToVisit(date);
}

export function getParkingSummary(date: Date = new Date()) {
  return parkingSummary(date);
}

/* ---------------------------------------------------------------- Darshan */

export function getSlots(date: Date): Promise<TimeSlot[]> {
  return delay(slotsForDay(date));
}

export function getQueueLines(date: Date = new Date()) {
  return queueLines(date);
}

export function getTodayTokens(date: Date = new Date()): DarshanToken[] {
  return tokensForDay(date);
}

export interface BookTokenInput {
  name: string;
  phone: string;
  count: number;
  slot: TimeSlot;
  darshanKind: DarshanKind;
  priority: TokenPriority;
  date: Date;
}

/** Books a darshan token. Rejects when the chosen slot is full. */
export async function bookToken(input: BookTokenInput, method?: 'upi' | 'card'): Promise<DarshanToken> {
  await delay(null, 1200);
  const slot = darshanSlots(input.darshanKind, slotsForDay(input.date)).find(s =>
    s.id === input.slot.id && s.startTime === input.slot.startTime && s.endTime === input.slot.endTime,
  );
  if (!slot || slot.isBlocked || slot.bookedCount + input.count > slot.maxCapacity) {
    throw new Error('SLOT_FULL');
  }
  const amount = DARSHAN_OPTIONS[input.darshanKind].price * input.count;
  if (!Number.isInteger(input.count) || input.count < 1 || (amount && !method)) {
    throw new Error('INVALID_BOOKING');
  }
  const token = createToken({ ...input, slot });
  return {
    ...token,
    visitDate: input.date.toISOString(),
    mockPayment: amount && method ? {
      method, amount, reference: 'DEMO-' + Date.now().toString(36).toUpperCase(),
    } : undefined,
  };
}

export async function cancelToken(tokenNumber: string): Promise<{ tokenNumber: string }> {
  await delay(null, 700);
  return { tokenNumber };
}

/* ----------------------------------------------------------------- Events */

export function getUpcomingEvents(limit?: number) {
  const now = Date.now();
  const upcoming = EVENTS_BY_DATE.filter(
    (e) => (e.endDate ?? e.date).getTime() >= now,
  );
  return typeof limit === 'number' ? upcoming.slice(0, limit) : upcoming;
}

export function getNextEvent(from: Date = new Date()) {
  return nextEvent(from);
}

export function getEventsOnDay(day: Date) {
  return eventsOnDay(day);
}

/* -------------------------------------------------------------- Donations */

export function getDonations(): Donation[] {
  return DONATIONS;
}

export function getDonationsToday(date: Date = new Date()): Donation[] {
  return donationsOnDay(date);
}

export interface DonateInput {
  eventId?: string;
  donorName: string;
  phone: string;
  email?: string;
  amount: number;
  type: DonationType;
  paymentMethod: PaymentMethod;
  frequency?: DonationFrequency;
  /** Supplied only when the donor asked for an 80G exemption certificate. */
  panNumber?: string;
  address?: string;
  dedication?: string;
  anonymous?: boolean;
}

/** Simulated payment + receipt generation. No real gateway is contacted. */
export async function submitDonation(input: DonateInput): Promise<Donation> {
  await delay(null, 2000);
  const date = new Date();
  const pan = input.panNumber?.trim().toUpperCase();
  return {
    id: `don-live-${Date.now()}`,
    eventId: input.eventId,
    donorName: input.donorName,
    phone: input.phone,
    email: input.email,
    amount: input.amount,
    type: input.type,
    paymentMethod: input.paymentMethod,
    receiptNumber: receiptNumber('AMT', date, Math.floor(Math.random() * 90000) + 10000),
    // An 80G certificate needs a PAN on file, so the two travel together.
    is80G: Boolean(pan),
    panNumber: pan || undefined,
    address: input.address?.trim() || undefined,
    frequency: input.frequency ?? 'once',
    dedication: input.dedication?.trim() || undefined,
    anonymous: input.anonymous,
    date,
  };
}

/* ------------------------------------------------------------------- Seva */

export function getSevaBookings(): SevaBooking[] {
  return SEVA_BOOKINGS;
}

export interface SevaBookingInput {
  paymentMethod?: PaymentMethod;
  eventId?: string;
  seva: SevaDefinition;
  name: string;
  phone: string;
  gothram?: string;
  nakshatram?: string;
  date: Date;
  timeSlot: string;
}

export async function bookSeva(input: SevaBookingInput): Promise<SevaBooking> {
  await delay(null, 1800);
  return {
    id: `seva-live-${Date.now()}`,
    eventId: input.eventId,
    paymentMethod: input.paymentMethod,
    sevaId: input.seva.id,
    sevaType: input.seva.name,
    devotee: {
      name: input.name,
      phone: input.phone,
      gothram: input.gothram,
      nakshatram: input.nakshatram,
    },
    date: input.date,
    timeSlot: input.timeSlot,
    amount: input.seva.amount,
    status: 'confirmed',
    receiptNumber: receiptNumber('SEVA', input.date, Math.floor(Math.random() * 90000) + 10000),
  };
}

/* -------------------------------------------------------------- Annadanam */

export function getAnnadanamToday(date: Date = new Date()) {
  return annadanamForDay(date);
}

export function getAnnadanamSchedule(days = 14, from: Date = new Date()) {
  return annadanamSchedule(days, from);
}

export function getTotalMealsServed() {
  return totalMealsServed();
}

/* ---------------------------------------------------------- Notifications */

export function getNotifications() {
  return NOTIFICATIONS;
}
