import { create } from 'zustand';
import {
  DEMO_DEVOTEES,
  newProfile,
  planFor,
  type DevoteePreferences,
  type DevoteeProfile,
  type FamilyMember,
  type MembershipTier,
} from '@shared/index';

/**
 * Devotee sign-in — a prototype, not an auth system.
 *
 * There is no backend, so there is nothing to authenticate against. Any
 * password is accepted for a known phone or email, and registration simply
 * mints a local profile. No password is ever stored, hashed or transmitted.
 * Swap `signIn`/`register` for real API calls and the rest of the app is
 * unchanged — every screen reads the profile from this store.
 */

const SESSION_KEY = 'amt.devotee.session';

interface DevoteeAuthState {
  profile: DevoteeProfile | null;
  /** True while the opening localStorage read is in flight. */
  ready: boolean;
  signIn: (identifier: string, password: string) => Promise<DevoteeProfile>;
  register: (input: RegisterInput) => Promise<DevoteeProfile>;
  signOut: () => void;
  updateProfile: (patch: Partial<DevoteeProfile>) => void;
  updatePreferences: (patch: Partial<DevoteePreferences>) => void;
  addFamilyMember: (member: Omit<FamilyMember, 'id'>) => void;
  removeFamilyMember: (id: string) => void;
  changeTier: (tier: MembershipTier) => void;
}

export interface RegisterInput {
  name: string;
  phone: string;
  email?: string;
  city?: string;
  gothram?: string;
  nakshatram?: string;
}

/* ------------------------------------------------------------- Persistence */

/** Field paths that hold Dates and so need rehydrating after JSON. */
function reviveProfile(raw: unknown): DevoteeProfile | null {
  if (!raw || typeof raw !== 'object') return null;
  const p = raw as DevoteeProfile;
  try {
    const isLegacyPrimary = p.id === 'dev-1' && p.name === 'Lakshmi Narayanan';
    return {
      ...p,
      ...(isLegacyPrimary
        ? {
            name: 'Santhosh Kumar',
            email: 'santhosh@example.com',
            avatarInitials: 'SK',
          }
        : {}),
      joinedAt: new Date(p.joinedAt),
      lastSignInAt: new Date(p.lastSignInAt),
      dateOfBirth: p.dateOfBirth ? new Date(p.dateOfBirth) : undefined,
      membership: {
        ...p.membership,
        startedOn: new Date(p.membership.startedOn),
        renewsOn: p.membership.renewsOn ? new Date(p.membership.renewsOn) : undefined,
      },
    };
  } catch {
    return null;
  }
}

function readSession(): DevoteeProfile | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? reviveProfile(JSON.parse(raw)) : null;
  } catch {
    // Private browsing, or storage disabled — the devotee simply stays signed out.
    return null;
  }
}

function writeSession(profile: DevoteeProfile | null): void {
  try {
    if (profile) localStorage.setItem(SESSION_KEY, JSON.stringify(profile));
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // Not fatal — the session just will not survive a reload.
  }
}

/* ----------------------------------------------------------------- Lookups */

function normalisePhone(value: string): string {
  return value.replace(/\D/g, '').slice(-10);
}

function findDemo(identifier: string): DevoteeProfile | undefined {
  const needle = identifier.trim().toLowerCase();
  const digits = normalisePhone(identifier);

  return DEMO_DEVOTEES.find(
    (d) =>
      d.email?.toLowerCase() === needle ||
      (digits.length === 10 && normalisePhone(d.phone) === digits),
  );
}

/** Mimics a round trip, so loading states are exercised in the demo. */
function delay<T>(value: T, ms = 650): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

/* ------------------------------------------------------------------- Store */

export const useDevoteeAuthStore = create<DevoteeAuthState>((set, get) => ({
  profile: readSession(),
  ready: true,

  async signIn(identifier, password) {
    if (!identifier.trim()) throw new Error('Enter your phone number or email');
    if (!password) throw new Error('Enter your password');

    const existing = get().profile;
    const demo = findDemo(identifier);

    // Known demo account, the currently stored account, or anything else —
    // in a prototype every well-formed identifier gets in.
    const base =
      demo ??
      (existing &&
      (existing.email?.toLowerCase() === identifier.trim().toLowerCase() ||
        normalisePhone(existing.phone) === normalisePhone(identifier))
        ? existing
        : null);

    if (!base) {
      throw new Error('No account found for that phone or email. Create one first.');
    }

    const profile: DevoteeProfile = { ...base, lastSignInAt: new Date() };
    await delay(null);
    writeSession(profile);
    set({ profile });
    return profile;
  },

  async register(input) {
    if (!input.name.trim()) throw new Error('Enter your name');
    if (normalisePhone(input.phone).length !== 10) {
      throw new Error('Enter a 10-digit mobile number');
    }
    if (findDemo(input.phone) || (input.email && findDemo(input.email))) {
      throw new Error('An account already exists for those details. Sign in instead.');
    }

    const profile = newProfile(input);
    await delay(null, 900);
    writeSession(profile);
    set({ profile });
    return profile;
  },

  signOut() {
    writeSession(null);
    set({ profile: null });
  },

  updateProfile(patch) {
    const current = get().profile;
    if (!current) return;
    const next = { ...current, ...patch };
    writeSession(next);
    set({ profile: next });
  },

  updatePreferences(patch) {
    const current = get().profile;
    if (!current) return;
    const next = { ...current, preferences: { ...current.preferences, ...patch } };
    writeSession(next);
    set({ profile: next });
  },

  addFamilyMember(member) {
    const current = get().profile;
    if (!current) return;
    const next = {
      ...current,
      family: [...current.family, { ...member, id: `fam-${Date.now()}` }],
    };
    writeSession(next);
    set({ profile: next });
  },

  removeFamilyMember(id) {
    const current = get().profile;
    if (!current) return;
    const next = { ...current, family: current.family.filter((m) => m.id !== id) };
    writeSession(next);
    set({ profile: next });
  },

  changeTier(tier) {
    const current = get().profile;
    if (!current) return;
    const plan = planFor(tier);
    const startedOn = new Date();
    const renewsOn = new Date(startedOn);
    renewsOn.setFullYear(renewsOn.getFullYear() + 1);

    const next: DevoteeProfile = {
      ...current,
      membership: {
        tier,
        status: tier === 'devotee' ? 'none' : 'active',
        startedOn,
        renewsOn: tier === 'devotee' || tier === 'life' ? undefined : renewsOn,
        mealCreditsTotal: plan.mealCredits,
        mealCreditsUsed: 0,
      },
    };
    writeSession(next);
    set({ profile: next });
  },
}));

/** Convenience selector — most screens only care whether someone is signed in. */
export function useIsSignedIn(): boolean {
  return useDevoteeAuthStore((s) => s.profile !== null);
}
