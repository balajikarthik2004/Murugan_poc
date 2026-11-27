import type {
  DevoteeActivity,
  DevoteeProfile,
  MembershipPlan,
  MembershipTier,
} from '../types';
import { createRng, pick, randomInt, startOfDay } from '../utils';
import { NAKSHATRAMS, SEVAS } from '../constants';
import { CITIES, GOTHRAMS } from './names';

/* ------------------------------------------------------- Membership plans */

/**
 * Four tiers, priced the way a Tamil Nadu temple trust actually prices them:
 * a free register-and-book tier, two annual tiers, and a one-time life
 * membership. Amounts land on the auspicious `…1` ending used for offerings.
 */
export const MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    tier: 'devotee',
    name: 'Devotee',
    nameTA: 'பக்தர்',
    nameHI: 'भक्त',
    price: 0,
    cadence: 'free',
    tagline: 'Book darshan tokens and keep your receipts in one place.',
    taglineTA: 'தரிசன டோக்கன் பதிவு செய்து, ரசீதுகளை ஒரே இடத்தில் வைத்திருங்கள்.',
    taglineHI: 'दर्शन टोकन बुक करें और अपनी रसीदें एक जगह रखें।',
    benefits: [
      'Online darshan token booking',
      'Live crowd and parking status',
      'Donation and seva history',
      'Festival reminders',
    ],
    benefitsTA: [
      'ஆன்லைன் தரிசன டோக்கன் பதிவு',
      'நேரடி கூட்டம் மற்றும் வாகன நிறுத்த நிலை',
      'நன்கொடை மற்றும் சேவை வரலாறு',
      'திருவிழா நினைவூட்டல்கள்',
    ],
    benefitsHI: [
      'ऑनलाइन दर्शन टोकन बुकिंग',
      'लाइव भीड़ और पार्किंग स्थिति',
      'दान और सेवा इतिहास',
      'त्योहार अनुस्मारक',
    ],
    mealCredits: 0,
    priorityDarshan: false,
    freeParking: false,
  },
  {
    tier: 'bhakta',
    name: 'Bhakta',
    nameTA: 'பக்த உறுப்பினர்',
    nameHI: 'भक्त सदस्यता',
    price: 1001,
    cadence: 'yearly',
    tagline: 'Priority slots on ordinary days and 12 sponsored meals a year.',
    taglineTA: 'சாதாரண நாட்களில் முன்னுரிமை நேரம் மற்றும் ஆண்டுக்கு 12 அன்னதான உணவு.',
    taglineHI: 'सामान्य दिनों में प्राथमिकता स्लॉट और वर्ष में 12 प्रायोजित भोजन।',
    benefits: [
      'Everything in Devotee',
      'Priority darshan slots on non-festival days',
      '12 annadanam meals sponsored each year',
      'Archanai booked in your name on your nakshatram',
      '80G receipts generated automatically',
    ],
    benefitsTA: [
      'பக்தர் திட்டத்தின் அனைத்தும்',
      'திருவிழா அல்லாத நாட்களில் முன்னுரிமை தரிசன நேரம்',
      'ஆண்டுதோறும் 12 அன்னதான உணவு ஸ்பான்சர்',
      'உங்கள் நட்சத்திர நாளில் உங்கள் பெயரில் அர்ச்சனை',
      '80G ரசீதுகள் தானாகவே உருவாக்கப்படும்',
    ],
    benefitsHI: [
      'भक्त स्तर की सभी सुविधाएँ',
      'गैर-त्योहार दिनों में प्राथमिकता दर्शन स्लॉट',
      'प्रतिवर्ष 12 अन्नदान भोजन प्रायोजित',
      'आपके नक्षत्र पर आपके नाम से अर्चना',
      '80G रसीदें स्वतः तैयार',
    ],
    mealCredits: 12,
    priorityDarshan: true,
    freeParking: false,
  },
  {
    tier: 'kavadi',
    name: 'Kavadi Patron',
    nameTA: 'காவடி ஆதரவாளர்',
    nameHI: 'कावड़ी संरक्षक',
    price: 5001,
    cadence: 'yearly',
    tagline: 'Festival-day priority, free parking and 60 sponsored meals.',
    taglineTA: 'திருவிழா நாட்களில் முன்னுரிமை, இலவச வாகன நிறுத்தம், 60 உணவு.',
    taglineHI: 'त्योहार के दिन प्राथमिकता, निःशुल्क पार्किंग और 60 प्रायोजित भोजन।',
    benefits: [
      'Everything in Bhakta',
      'Priority darshan on festival days, including Thaipusam and Sashti',
      'Reserved parking in the hilltop lot',
      '60 annadanam meals sponsored each year',
      'Invitation to Kumbhabhishekam and trust events',
    ],
    benefitsTA: [
      'பக்த உறுப்பினர் திட்டத்தின் அனைத்தும்',
      'தைப்பூசம், சஷ்டி உள்ளிட்ட திருவிழா நாட்களில் முன்னுரிமை தரிசனம்',
      'மலைமேல் வாகன நிறுத்தத்தில் ஒதுக்கப்பட்ட இடம்',
      'ஆண்டுதோறும் 60 அன்னதான உணவு ஸ்பான்சர்',
      'கும்பாபிஷேகம் மற்றும் அறக்கட்டளை நிகழ்வுகளுக்கு அழைப்பு',
    ],
    benefitsHI: [
      'भक्त सदस्यता की सभी सुविधाएँ',
      'थाईपूसम और षष्ठी सहित त्योहारों पर प्राथमिकता दर्शन',
      'पहाड़ी पार्किंग में आरक्षित स्थान',
      'प्रतिवर्ष 60 अन्नदान भोजन प्रायोजित',
      'कुंभाभिषेकम और ट्रस्ट कार्यक्रमों में आमंत्रण',
    ],
    mealCredits: 60,
    priorityDarshan: true,
    freeParking: true,
  },
  {
    tier: 'life',
    name: 'Life Member',
    nameTA: 'வாழ்நாள் உறுப்பினர்',
    nameHI: 'आजीवन सदस्य',
    price: 25001,
    cadence: 'one-time',
    tagline: 'A one-time offering. Never renews.',
    taglineTA: 'ஒரு முறை காணிக்கை. புதுப்பிக்க வேண்டியதில்லை.',
    taglineHI: 'एकमुश्त भेंट। नवीनीकरण की आवश्यकता नहीं।',
    benefits: [
      'Everything in Kavadi Patron, for life',
      'Name inscribed on the donor board at the prakaram',
      '120 annadanam meals sponsored each year',
      'Two guest passes for every festival',
      'Annual trust report sent to your address',
    ],
    benefitsTA: [
      'காவடி ஆதரவாளர் திட்டத்தின் அனைத்தும், வாழ்நாள் முழுவதும்',
      'பிராகாரத்தில் உள்ள நன்கொடையாளர் பலகையில் பெயர் பொறிக்கப்படும்',
      'ஆண்டுதோறும் 120 அன்னதான உணவு ஸ்பான்சர்',
      'ஒவ்வொரு திருவிழாவுக்கும் இரண்டு விருந்தினர் அனுமதி',
      'ஆண்டு அறக்கட்டளை அறிக்கை உங்கள் முகவரிக்கு',
    ],
    benefitsHI: [
      'कावड़ी संरक्षक की सभी सुविधाएँ, आजीवन',
      'प्राकारम के दानदाता बोर्ड पर नाम अंकित',
      'प्रतिवर्ष 120 अन्नदान भोजन प्रायोजित',
      'प्रत्येक त्योहार के लिए दो अतिथि पास',
      'वार्षिक ट्रस्ट रिपोर्ट आपके पते पर',
    ],
    mealCredits: 120,
    priorityDarshan: true,
    freeParking: true,
  },
];

export function planFor(tier: MembershipTier): MembershipPlan {
  return MEMBERSHIP_PLANS.find((p) => p.tier === tier) ?? MEMBERSHIP_PLANS[0];
}

/* ----------------------------------------------------- Seeded accounts */

const DEVOTEE_SEED = 20261127;

/**
 * Demo accounts, so the prototype can be signed into and immediately show a
 * populated dashboard rather than an empty one. Any password is accepted —
 * see `devoteeAuthStore`.
 */
export const DEMO_DEVOTEES: Array<DevoteeProfile & { demoNote: string }> = (() => {
  const rng = createRng(DEVOTEE_SEED);
  const today = startOfDay(new Date());

  const make = (
    index: number,
    name: string,
    phone: string,
    email: string,
    tier: MembershipTier,
    monthsAgo: number,
    demoNote: string,
  ): DevoteeProfile & { demoNote: string } => {
    const plan = planFor(tier);
    const startedOn = new Date(today);
    startedOn.setMonth(startedOn.getMonth() - monthsAgo);

    const renewsOn = new Date(startedOn);
    renewsOn.setFullYear(renewsOn.getFullYear() + 1);

    const daysToRenewal = Math.round((renewsOn.getTime() - today.getTime()) / 86400000);

    return {
      id: `dev-${index}`,
      devoteeId: `AMT-D-${String(1000 + index * 37).padStart(4, '0')}`,
      name,
      phone,
      email,
      gothram: pick(rng, GOTHRAMS),
      nakshatram: pick(rng, NAKSHATRAMS),
      address: 'Thillai Nagar',
      city: pick(rng, CITIES),
      pincode: '635109',
      family: [],
      membership: {
        tier,
        status:
          tier === 'devotee'
            ? 'none'
            : tier === 'life'
              ? 'active'
              : daysToRenewal <= 0
                ? 'expired'
                : daysToRenewal <= 45
                  ? 'expiring'
                  : 'active',
        startedOn,
        renewsOn: tier === 'devotee' || tier === 'life' ? undefined : renewsOn,
        mealCreditsTotal: plan.mealCredits,
        mealCreditsUsed:
          plan.mealCredits === 0 ? 0 : randomInt(rng, 0, Math.floor(plan.mealCredits * 0.7)),
      },
      preferences: {
        festivalAlerts: true,
        crowdAdvisories: true,
        sevaReminders: tier !== 'devotee',
        donationReceipts: true,
        channel: 'whatsapp',
      },
      joinedAt: startedOn,
      lastSignInAt: new Date(today.getTime() - randomInt(rng, 1, 9) * 86400000),
      avatarInitials: initialsOf(name),
      demoNote,
    };
  };

  return [
    make(1, 'Lakshmi Narayanan', '98430 11204', 'lakshmi@example.com', 'kavadi', 8,
      'Kavadi Patron · full history'),
    make(2, 'Meenakshi Sundaram', '94870 55311', 'meenakshi@example.com', 'bhakta', 11,
      'Bhakta · renewal due soon'),
    make(3, 'Arjun Prakash', '90031 77824', 'arjun@example.com', 'devotee', 2,
      'Free tier · new devotee'),
    make(4, 'Rajeshwari Krishnan', '99445 20917', 'rajeshwari@example.com', 'life', 26,
      'Life Member'),
  ];
})();

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** Mints a fresh devotee id for a newly registered account. */
export function nextDevoteeId(): string {
  const n = 1100 + Math.floor(Math.random() * 8800);
  return `AMT-D-${n}`;
}

/* ------------------------------------------------------- Activity feed */

const ACTIVITY_SEED = 981172;

/**
 * A devotee's own history — darshan tokens, sevas, donations and meals.
 *
 * Seeded per devotee id, so the same account always shows the same history
 * and a screenshot taken for the client stays reproducible.
 */
export function activityFor(devoteeId: string, months = 9): DevoteeActivity[] {
  let hash = ACTIVITY_SEED;
  for (const ch of devoteeId) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  const rng = createRng(hash);

  const out: DevoteeActivity[] = [];
  const today = startOfDay(new Date());
  const count = randomInt(rng, 14, 26);

  for (let i = 0; i < count; i += 1) {
    const daysAgo = randomInt(rng, 1, months * 30);
    const at = new Date(today.getTime() - daysAgo * 86400000);
    at.setHours(randomInt(rng, 6, 20), randomInt(rng, 0, 59), 0, 0);

    const roll = rng();
    if (roll < 0.34) {
      out.push({
        id: `act-${devoteeId}-${i}`,
        kind: 'darshan',
        title: 'Darshan token',
        titleTA: 'தரிசன டோக்கன்',
        titleHI: 'दर्शन टोकन',
        reference: `AMT-${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}${String(at.getDate()).padStart(2, '0')}-${String(randomInt(rng, 1, 400)).padStart(4, '0')}`,
        at,
        status: 'completed',
      });
    } else if (roll < 0.62) {
      const seva = pick(rng, SEVAS);
      out.push({
        id: `act-${devoteeId}-${i}`,
        kind: 'seva',
        title: seva.name,
        titleTA: seva.nameTA,
        titleHI: seva.nameHI,
        amount: seva.amount,
        reference: `SEV-${randomInt(rng, 10000, 99999)}`,
        at,
        status: 'completed',
      });
    } else if (roll < 0.88) {
      out.push({
        id: `act-${devoteeId}-${i}`,
        kind: 'donation',
        title: 'Donation',
        titleTA: 'நன்கொடை',
        titleHI: 'दान',
        amount: pick(rng, [501, 1001, 2501, 5001, 11001]),
        reference: `AMT/${at.getFullYear()}/${randomInt(rng, 1000, 9999)}`,
        at,
        status: 'completed',
      });
    } else {
      out.push({
        id: `act-${devoteeId}-${i}`,
        kind: 'annadanam',
        title: 'Annadanam sponsored',
        titleTA: 'அன்னதானம் ஸ்பான்சர்',
        titleHI: 'अन्नदान प्रायोजित',
        amount: pick(rng, [1001, 2501, 5001]),
        reference: `ANN-${randomInt(rng, 1000, 9999)}`,
        at,
        status: 'completed',
      });
    }
  }

  return out.sort((a, b) => b.at.getTime() - a.at.getTime());
}

/** Builds a blank profile for someone registering for the first time. */
export function newProfile(input: {
  name: string;
  phone: string;
  email?: string;
  city?: string;
  gothram?: string;
  nakshatram?: string;
}): DevoteeProfile {
  const now = new Date();
  return {
    id: `dev-${now.getTime()}`,
    devoteeId: nextDevoteeId(),
    name: input.name,
    phone: input.phone,
    email: input.email || undefined,
    city: input.city || undefined,
    gothram: input.gothram || undefined,
    nakshatram: input.nakshatram || undefined,
    family: [],
    membership: {
      tier: 'devotee',
      status: 'none',
      startedOn: now,
      mealCreditsTotal: 0,
      mealCreditsUsed: 0,
    },
    preferences: {
      festivalAlerts: true,
      crowdAdvisories: true,
      sevaReminders: false,
      donationReceipts: true,
      channel: 'sms',
    },
    joinedAt: now,
    lastSignInAt: now,
    avatarInitials: initialsOf(input.name),
  };
}
