import { format } from 'date-fns';
import {
  TEMPLE,
  formatINR,
  type TempleEvent,
  type NotificationChannel,
  type DevoteeNotification,
} from '@shared/index';
import { getEvents } from './services';

export const covers = [
  'thaipusam',
  'shivaratri',
  'panguni-uthiram',
  'tamil-new-year',
  'vaikasi-visakam',
  'annadanam',
  'navaratri',
  'cultural',
];
export type Activity = { time: string; name: string; place: string };
export type Expense = { item: string; quantity: number; price: number };
export type EntryOption = { name: string; price: number };
export type Campaign = {
  id: string;
  name: string;
  tamil: string;
  date: string;
  cover: string;
  message: string;
  entry: string;
  entryOptions?: EntryOption[];
  programme: Activity[];
  costs: Expense[];
  pledged: number;
  sample: boolean;
};
export type Announcement = {
  id: string;
  campaignId: string;
  title: string;
  tamil: string;
  body: string;
  at: number;
  channel: NotificationChannel;
};
export type CampaignStore = { campaigns: Campaign[]; notices: Announcement[] };
export const total = (c: Campaign) =>
  c.costs.reduce((sum, row) => sum + row.quantity * row.price, 0);
export function dateInIndia(now = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(now);
}
export function festivalDate(c: Campaign) {
  return format(new Date(c.date + 'T12:00:00'), 'EEEE, d MMMM yyyy');
}
export function clock(time: string) {
  return format(new Date('2000-01-01T' + time), 'h:mm a');
}
export function coverOf(event: TempleEvent) {
  const image = event.imageUrl.split('/').pop()?.split('.')[0] ?? '';
  if (covers.includes(image)) return image;
  return event.type === 'annadanam'
    ? 'annadanam'
    : event.type === 'festival'
      ? 'thaipusam'
      : event.type === 'special-pooja'
        ? 'vaikasi-visakam'
        : 'cultural';
}
export function fromEvent(event?: TempleEvent): Campaign {
  const image = event ? coverOf(event) : 'cultural';
  return {
    id: event?.id ?? crypto.randomUUID(),
    name: event?.name ?? '',
    tamil: event?.nameTA ?? '',
    date: event ? format(event.date, 'yyyy-MM-dd') : '',
    cover: image,
    message: event?.description ?? '',
    entry: '',
    programme: [
      {
        time: event ? format(event.date, 'HH:mm') : '06:00',
        name: event?.name ?? '',
        place: event?.venue || 'Main sanctum',
      },
    ],
    costs: [{ item: '', quantity: 1, price: 0 }],
    pledged: 0,
    sample: false,
  };
}
function sampleCampaign(): Campaign {
  const event = getEvents().find((e) => e.id === 'evt-thaipusam-2027')!;
  return {
    ...fromEvent(event),
    sample: true,
    message:
      'Join us at Azhagan Murugan Temple for Thaipusam. Bring your paal kudam to the main gate before the procession and stay for Annadanam after the morning pooja.',
    entry: 'Free entry and Annadanam. Please arrive 30 minutes early for the procession.',
    programme: [
      { time: '04:00', name: 'Special abhishekam', place: 'Main sanctum' },
      { time: '06:00', name: 'Kavadi & paal kudam procession', place: 'Main gate to hilltop' },
      { time: '08:30', name: 'Alankaram & deeparadhanai', place: 'Main sanctum' },
      { time: '10:00', name: 'Annadanam for 800 devotees', place: 'Dining hall' },
      { time: '18:00', name: 'Evening pooja & Thiruppugazh', place: 'Temple courtyard' },
    ],
    costs: [
      { item: 'Annadanam meals', quantity: 800, price: 75 },
      { item: 'Flowers & decorations', quantity: 1, price: 25000 },
      { item: 'Abhishekam supplies', quantity: 1, price: 18000 },
      { item: 'Procession & music', quantity: 1, price: 14000 },
      { item: 'Water & refreshments', quantity: 800, price: 10 },
    ],
    pledged: 75000,
  };
}
export const storageKey = 'amt.festival-campaigns.v1';
export function loadCampaigns(): CampaignStore {
  const stored = localStorage.getItem(storageKey);
  if (!stored) return { campaigns: [sampleCampaign()], notices: [] };
  const data = JSON.parse(stored);
  if (!Array.isArray(data.campaigns) || !Array.isArray(data.notices))
    throw Error('Invalid campaign data');
  return data;
}
export function announcementText(c: Campaign) {
  return [
    c.sample ? 'Sample plan · Subject to confirmation' : '',
    [c.name, c.tamil].filter(Boolean).join(' · '),
    festivalDate(c),
    TEMPLE.name + ', Hosur',
    c.message,
    ...c.programme.map((a) => clock(a.time) + ' — ' + a.name + ' · ' + a.place),
    c.entry,
    ...(c.entryOptions ?? []).map(
      (option) =>
        option.name + ' — ' + (option.price ? formatINR(option.price) + ' per person' : 'Free'),
    ),
    'Estimated festival budget: ' + formatINR(total(c)),
    ...c.costs.map((r) => r.item + ' — ' + formatINR(r.quantity * r.price)),
    'Enquiries: ' + TEMPLE.phone,
  ]
    .filter(Boolean)
    .join('\n');
}
export function campaignLog(): DevoteeNotification[] {
  try {
    return loadCampaigns().notices.map((n) => ({
      id: n.id,
      title: n.title,
      titleTA: n.tamil || n.title,
      body: n.body,
      bodyTA: n.body,
      category: 'festival',
      channel: n.channel,
      sentAt: new Date(n.at),
      read: false,
    }));
  } catch {
    return [];
  }
}

export function campaignStatus(c: Campaign, notices: Announcement[], now: Date) {
  const history = notices.filter((n) => n.campaignId === c.id);
  if (history.some((n) => n.at > +now)) return 'Scheduled';
  if (c.date < dateInIndia(now)) return 'Ended';
  if (!history.length) return 'Draft';
  return history[0].body === announcementText(c) ? 'Announced' : 'Revised draft';
}
export function eventMismatch(c: Campaign, event?: TempleEvent) {
  return !!event && (event.cancelled || format(event.date, 'yyyy-MM-dd') !== c.date);
}
export function exportBudget(c: Campaign) {
  const rows = [
    ['Expense', 'Quantity', 'Unit price (INR)', 'Total (INR)'],
    ...c.costs.map((r) => [r.item, r.quantity, r.price, r.quantity * r.price]),
    ['Estimated total', '', '', total(c)],
    ['Pledged', '', '', c.pledged],
    ['Balance needed', '', '', Math.max(0, total(c) - c.pledged)],
  ];
  const csv = rows
    .map((row) =>
      row
        .map((value) => {
          const text = String(value);
          const safe = /^\s*[=+@-]/.test(text) ? "'" + text : text;
          return '"' + safe.replace(/"/g, '""') + '"';
        })
        .join(','),
    )
    .join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
  link.download = c.name + '-' + c.date + '-budget.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
