import { CAMERAS, ZONE_SEED } from '../constants';
import type {
  AIDetection,
  AIDetectionKind,
  AnnadanamDay,
  CrowdAlert,
  DevoteeNotification,
  Incident,
  IncidentStatus,
  IncidentType,
  StaffMember,
  StaffRole,
} from '../types';
import { createRng, pick, randomInt, startOfDay } from '../utils';
import {
  ANNADANAM_MENU,
  DEPARTMENTS,
  FEMALE_FIRST_NAMES,
  MALE_FIRST_NAMES,
  RESPONSE_TEAMS,
  SURNAME_INITIALS,
  fullName,
  phoneNumber,
} from './names';
import { crowdMultiplierForDay, eventsOnDay } from './events';
import { totalPopulationAt } from './crowd';

/* ----------------------------------------------------------- Crowd alerts */

const ALERT_MESSAGES: Record<string, string> = {
  yellow: 'approaching capacity — monitor closely',
  orange: 'heavy congestion — consider diverting arrivals',
  red: 'critical density — hold entry and deploy marshals',
};

const AUTO_ACTIONS = [
  'Announcement triggered on PA system',
  'Gate 2 diverted to ramp path',
  'Marshals dispatched to zone',
  'Entry metered to 40 per minute',
  'Additional darshan lane opened',
];

/** Seeded alert history for the last 7 days. */
export const ALERT_HISTORY: CrowdAlert[] = (() => {
  const rng = createRng(20261127);
  const out: CrowdAlert[] = [];
  const now = new Date();

  for (let i = 0; i < 46; i += 1) {
    const daysAgo = randomInt(rng, 0, 6);
    const triggeredAt = new Date(now);
    triggeredAt.setDate(triggeredAt.getDate() - daysAgo);
    triggeredAt.setHours(randomInt(rng, 6, 20), randomInt(rng, 0, 59), 0, 0);
    if (triggeredAt > now) triggeredAt.setDate(triggeredAt.getDate() - 1);

    const zone = pick(rng, ZONE_SEED);
    const level = pick(rng, ['yellow', 'yellow', 'yellow', 'orange', 'orange', 'red'] as const);
    const resolved = daysAgo > 0 || rng() > 0.25;

    out.push({
      id: `alert-${i}`,
      zoneId: zone.id,
      zoneName: zone.name,
      level,
      message: `${zone.name} ${ALERT_MESSAGES[level]}`,
      occupancyPct: level === 'red' ? randomInt(rng, 95, 104) : level === 'orange' ? randomInt(rng, 85, 94) : randomInt(rng, 75, 84),
      triggeredAt,
      resolvedAt: resolved
        ? new Date(triggeredAt.getTime() + randomInt(rng, 4, 45) * 60000)
        : undefined,
      resolvedBy: resolved ? 'Crowd Control Desk' : undefined,
      autoAction: rng() > 0.4 ? pick(rng, AUTO_ACTIONS) : undefined,
    });
  }
  return out.sort((a, b) => b.triggeredAt.getTime() - a.triggeredAt.getTime());
})();

export function activeAlerts(): CrowdAlert[] {
  return ALERT_HISTORY.filter((a) => !a.resolvedAt);
}

/* -------------------------------------------------------------- Incidents */

const INCIDENT_TYPES: IncidentType[] = [
  'medical', 'medical', 'lost-person', 'lost-person', 'crowd-surge', 'theft', 'other', 'fire',
];

const INCIDENT_TEXT: Record<IncidentType, string[]> = {
  medical: [
    'Elderly devotee felt giddy while climbing the hill steps',
    'Devotee reported chest discomfort near the queue corridor',
    'Minor fainting case during peak abhishekam rush',
  ],
  'crowd-surge': [
    'Sudden surge at the steps after the deeparadhanai bell',
    'Push from the rear of the queue corridor towards the sanctum',
  ],
  'lost-person': [
    'Child separated from family near the Annadanam hall',
    'Elderly devotee lost contact with group at the main gate',
  ],
  theft: [
    'Footwear reported missing from the stand near Gate 2',
    'Devotee reported missing mobile phone in the queue line',
  ],
  fire: ['Smoke reported from a camphor tray near the prakaram'],
  other: [
    'Water point at the steps ran dry during peak hour',
    'PA speaker at the entry gate not functioning',
    'Barricade displaced at the queue corridor entrance',
  ],
};

export const INCIDENTS: Incident[] = (() => {
  const rng = createRng(20261127 + 5);
  const out: Incident[] = [];
  const now = new Date();

  for (let i = 0; i < 34; i += 1) {
    const type = pick(rng, INCIDENT_TYPES);
    const daysAgo = randomInt(rng, 0, 20);
    const reportedAt = new Date(now);
    reportedAt.setDate(reportedAt.getDate() - daysAgo);
    reportedAt.setHours(randomInt(rng, 6, 20), randomInt(rng, 0, 59), 0, 0);
    if (reportedAt > now) reportedAt.setHours(now.getHours() - 1);

    const status: IncidentStatus =
      daysAgo > 1 ? 'resolved' : pick(rng, ['open', 'responding', 'resolved'] as const);

    out.push({
      id: `inc-${String(i + 1).padStart(3, '0')}`,
      type,
      description: pick(rng, INCIDENT_TEXT[type]),
      zoneId: pick(rng, ZONE_SEED).id,
      reportedBy: pick(rng, ['Gate Marshal', 'CCTV Operator', 'Volunteer Desk', 'Security Lead']),
      reportedAt,
      status,
      assignedTeam: status === 'open' ? undefined : pick(rng, RESPONSE_TEAMS),
      resolvedAt:
        status === 'resolved'
          ? new Date(reportedAt.getTime() + randomInt(rng, 6, 90) * 60000)
          : undefined,
    });
  }
  return out.sort((a, b) => b.reportedAt.getTime() - a.reportedAt.getTime());
})();

/* ----------------------------------------------------------- AI detection */

const DETECTION_LABELS: Record<AIDetectionKind, string> = {
  'crowd-density': 'High density cluster',
  'unattended-object': 'Unattended object',
  'perimeter-breach': 'Perimeter breach',
  'unusual-gathering': 'Unusual gathering',
};

/**
 * Simulated AI overlays for a camera. Regenerated on each call so boxes drift
 * between renders, which is what sells the live feel in the demo.
 */
export function detectionsFor(cameraId: string, density: number): AIDetection[] {
  const rng = createRng(Date.now() / 3000 + cameraId.charCodeAt(5));
  const count = density > 0.8 ? randomInt(rng, 2, 4) : density > 0.5 ? randomInt(rng, 1, 3) : randomInt(rng, 0, 1);
  const out: AIDetection[] = [];

  for (let i = 0; i < count; i += 1) {
    const kind: AIDetectionKind =
      i === 0 && density > 0.5
        ? 'crowd-density'
        : pick(rng, ['crowd-density', 'unattended-object', 'perimeter-breach', 'unusual-gathering'] as const);
    out.push({
      id: `det-${cameraId}-${i}`,
      cameraId,
      kind,
      confidence: randomInt(rng, 72, 98),
      box: {
        x: randomInt(rng, 5, 60),
        y: randomInt(rng, 10, 55),
        w: randomInt(rng, 18, 35),
        h: randomInt(rng, 18, 32),
      },
      label: DETECTION_LABELS[kind],
      detectedAt: new Date(),
    });
  }
  return out;
}

/** Camera uptime series for the health page. */
export function cameraUptimeSeries() {
  return CAMERAS.map((c) => ({ label: c.id, value: Number(c.uptimePct.toFixed(1)) }));
}

/* -------------------------------------------------------------- Annadanam */

export function annadanamForDay(date: Date): AnnadanamDay {
  const rng = createRng(startOfDay(date).getTime() / 100000);
  const multiplier = crowdMultiplierForDay(date);
  const planned = Math.min(850, Math.round(280 * multiplier));
  const now = new Date();
  const isToday = startOfDay(date).getTime() === startOfDay(now).getTime();
  const isPast = startOfDay(date).getTime() < startOfDay(now).getTime();

  // Partial service on today, full on past days, nothing yet on future days.
  const progress = isPast ? 0.94 + rng() * 0.06 : isToday ? servedFraction(now) : 0;
  const sponsored = rng() > 0.45;

  return {
    date: startOfDay(date),
    plannedMeals: planned,
    servedMeals: Math.round(planned * progress),
    sponsorName: sponsored ? sponsorName(rng) : undefined,
    sponsorAmount: sponsored ? pick(rng, [11000, 21000, 25000, 51000]) : undefined,
    volunteers: randomInt(rng, 18, 45),
    menu: pick(rng, ANNADANAM_MENU),
  };
}

function servedFraction(now: Date): number {
  const hour = now.getHours();
  if (hour < 11) return 0;
  if (hour > 15) return 0.98;
  return (hour - 11) / 4;
}

function sponsorName(rng: () => number): string {
  const isMale = rng() > 0.5;
  const first = pick(rng, isMale ? MALE_FIRST_NAMES : FEMALE_FIRST_NAMES);
  const initial = pick(rng, SURNAME_INITIALS);
  return `${fullName(first, initial)} & Family`;
}

export function annadanamSchedule(days = 14, from: Date = new Date()): AnnadanamDay[] {
  const out: AnnadanamDay[] = [];
  for (let i = 0; i < days; i += 1) {
    const day = new Date(from);
    day.setDate(day.getDate() + i);
    out.push(annadanamForDay(day));
  }
  return out;
}

/** Cumulative meals served since the Kumbhabhishekam — the devotee impact counter. */
export function totalMealsServed(): number {
  const since = new Date('2025-11-03');
  const now = new Date();
  const days = Math.max(0, Math.round((now.getTime() - since.getTime()) / 86400000));
  // Averaged against the festival calendar rather than summing every day.
  return Math.round(days * 1280);
}

/* ------------------------------------------------------------------ Staff */

const ROLE_POOL: StaffRole[] = [
  'crowd-officer', 'crowd-officer', 'crowd-officer', 'volunteer', 'volunteer',
  'volunteer', 'volunteer', 'priest', 'priest', 'accounts', 'super-admin',
];

export const STAFF: StaffMember[] = (() => {
  const rng = createRng(20261127 + 77);
  const out: StaffMember[] = [];

  for (let i = 0; i < 42; i += 1) {
    const isMale = rng() > 0.55;
    const first = pick(rng, isMale ? MALE_FIRST_NAMES : FEMALE_FIRST_NAMES);
    const initial = pick(rng, SURNAME_INITIALS);
    const name = fullName(first, initial);
    const shift = pick(rng, ['morning', 'morning', 'evening', 'evening', 'night', 'off'] as const);
    const joined = new Date(2025, randomInt(rng, 0, 11), randomInt(rng, 1, 28));

    out.push({
      id: `staff-${String(i + 1).padStart(3, '0')}`,
      name,
      role: pick(rng, ROLE_POOL),
      phone: phoneNumber(rng),
      email: `${first.toLowerCase()}.${initial.toLowerCase()}@azhaganmurugan.org`,
      department: pick(rng, DEPARTMENTS),
      shift,
      isOnDuty: shift !== 'off' && rng() > 0.25,
      joinedAt: joined,
    });
  }
  return out;
})();

/* -------------------------------------------------------- Notifications */

export const NOTIFICATIONS: DevoteeNotification[] = (() => {
  const rng = createRng(20261127 + 13);
  const now = new Date();
  const upcoming = eventsOnDay(new Date(now.getTime() + 86400000 * 5))[0];

  const seeds: Array<Omit<DevoteeNotification, 'id' | 'sentAt' | 'read' | 'deliveredCount'>> = [
    {
      title: 'Karthikai Deepam — extended darshan hours',
      titleTA: 'கார்த்திகை தீபம் — நீட்டிக்கப்பட்ட தரிசன நேரம்',
      body: 'The temple will remain open from 04:30 to 23:30 on 2 December. Book your darshan token in advance to avoid the hill-step queue.',
      bodyTA: 'டிசம்பர் 2 அன்று கோயில் காலை 04:30 முதல் இரவு 23:30 வரை திறந்திருக்கும். மலைப்படி வரிசையைத் தவிர்க்க முன்கூட்டியே தரிசன டோக்கன் பதிவு செய்யுங்கள்.',
      category: 'festival',
      channel: 'push',
    },
    {
      title: 'Heavy crowd advisory — this evening',
      titleTA: 'அதிக கூட்ட எச்சரிக்கை — இன்று மாலை',
      body: 'Very high crowd expected between 18:00 and 20:00. Senior citizens may use the priority queue at Gate 2.',
      bodyTA: 'மாலை 18:00 முதல் 20:00 வரை அதிக கூட்டம் எதிர்பார்க்கப்படுகிறது. மூத்த குடிமக்கள் வாயில் 2-ல் முன்னுரிமை வரிசையைப் பயன்படுத்தலாம்.',
      category: 'crowd',
      channel: 'push',
    },
    {
      title: 'Your darshan token is confirmed',
      titleTA: 'உங்கள் தரிசன டோக்கன் உறுதி செய்யப்பட்டது',
      body: 'Show the QR code at Gate 1. Please arrive 15 minutes before your slot.',
      bodyTA: 'வாயில் 1-ல் QR குறியீட்டைக் காட்டவும். உங்கள் நேரத்திற்கு 15 நிமிடங்கள் முன்பாக வரவும்.',
      category: 'darshan',
      channel: 'in-app',
    },
    {
      title: 'Hill stairway maintenance — 9 to 11 February',
      titleTA: 'மலைப்படி பராமரிப்பு — பிப்ரவரி 9 முதல் 11 வரை',
      body: 'Devotees will be routed via the ramp path. Expect slower movement during peak hours.',
      bodyTA: 'பக்தர்கள் சாய்வுப் பாதை வழியாக அனுப்பப்படுவர். உச்ச நேரங்களில் மெதுவான நகர்வு எதிர்பார்க்கப்படுகிறது.',
      category: 'general',
      channel: 'sms',
    },
    {
      title: 'Annadanam sponsorship slots open',
      titleTA: 'அன்னதான நிதி வழங்க வாய்ப்பு',
      body: 'Sponsor a full day of annadanam for ₹11,000. Three slots remain for this month.',
      bodyTA: '₹11,000-க்கு ஒரு நாள் முழு அன்னதானம் வழங்கலாம். இம்மாதம் மூன்று இடங்கள் உள்ளன.',
      category: 'general',
      channel: 'push',
    },
  ];

  if (upcoming) {
    seeds.push({
      title: `${upcoming.name} is coming up`,
      titleTA: `${upcoming.nameTA} வருகிறது`,
      body: upcoming.description,
      bodyTA: upcoming.descriptionTA,
      category: 'festival',
      channel: 'push',
    });
  }

  return seeds.map((seed, i) => {
    const sentAt = new Date(now);
    sentAt.setDate(sentAt.getDate() - randomInt(rng, 0, 9));
    sentAt.setHours(randomInt(rng, 7, 20), randomInt(rng, 0, 59), 0, 0);
    return {
      ...seed,
      id: `notif-${i}`,
      sentAt,
      read: rng() > 0.45,
      deliveredCount: randomInt(rng, 140, 760),
    };
  }).sort((a, b) => b.sentAt.getTime() - a.sentAt.getTime());
})();

/* ------------------------------------------------------- Dashboard totals */

/** Headline numbers for the admin command-centre stat cards. */
export function commandCenterStats(date: Date = new Date()) {
  const population = totalPopulationAt(date);
  const camerasOnline = CAMERAS.filter((c) => c.status === 'online').length;
  return {
    liveCrowd: population,
    camerasOnline,
    camerasTotal: CAMERAS.length,
    openAlerts: activeAlerts().length,
    openIncidents: INCIDENTS.filter((i) => i.status !== 'resolved').length,
    staffOnDuty: STAFF.filter((s) => s.isOnDuty).length,
  };
}
