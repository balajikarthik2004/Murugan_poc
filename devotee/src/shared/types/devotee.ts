/**
 * Devotee accounts and membership.
 *
 * These sit alongside the operational types in `./index.ts`. The admin app
 * imports the same file, so a devotee record looks identical on both sides.
 */

export type MembershipTier = 'devotee' | 'bhakta' | 'kavadi' | 'life';

export type MembershipStatus = 'active' | 'expiring' | 'expired' | 'none';

export interface DevoteeProfile {
  id: string;
  /** Human-facing membership id, e.g. "AMT-D-0042". */
  devoteeId: string;
  name: string;
  phone: string;
  email?: string;
  /** Lineage details, asked for by the priest at an archanai. */
  gothram?: string;
  nakshatram?: string;
  rasi?: string;
  dateOfBirth?: Date;
  address?: string;
  city?: string;
  pincode?: string;
  panNumber?: string;
  /** Family members added to a booking — spouse, children, parents. */
  family: FamilyMember[];
  membership: Membership;
  preferences: DevoteePreferences;
  joinedAt: Date;
  lastSignInAt: Date;
  avatarInitials: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  relation: 'spouse' | 'son' | 'daughter' | 'father' | 'mother' | 'other';
  nakshatram?: string;
  gothram?: string;
}

export interface Membership {
  tier: MembershipTier;
  status: MembershipStatus;
  /** Absent for the free tier and for life membership. */
  renewsOn?: Date;
  startedOn: Date;
  /** Annadanam meals the member has sponsored through their tier credits. */
  mealCreditsUsed: number;
  mealCreditsTotal: number;
}

export interface MembershipPlan {
  tier: MembershipTier;
  name: string;
  nameTA: string;
  nameHI: string;
  /** Annual price in rupees; 0 is free, and the life tier is a one-off. */
  price: number;
  cadence: 'free' | 'yearly' | 'one-time';
  tagline: string;
  taglineTA: string;
  taglineHI: string;
  benefits: string[];
  benefitsTA: string[];
  benefitsHI: string[];
  /** Annadanam meals included each year. */
  mealCredits: number;
  priorityDarshan: boolean;
  freeParking: boolean;
}

export interface DevoteePreferences {
  festivalAlerts: boolean;
  crowdAdvisories: boolean;
  sevaReminders: boolean;
  donationReceipts: boolean;
  /** Channel the devotee wants to be reached on. */
  channel: 'sms' | 'whatsapp' | 'email';
}

/** A single row in the devotee's own activity feed. */
export interface DevoteeActivity {
  id: string;
  kind: 'darshan' | 'seva' | 'donation' | 'annadanam' | 'membership';
  title: string;
  titleTA: string;
  titleHI: string;
  amount?: number;
  reference: string;
  at: Date;
  status: 'completed' | 'upcoming' | 'cancelled';
}
