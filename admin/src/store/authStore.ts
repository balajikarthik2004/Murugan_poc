import { create } from 'zustand';
import type { StaffRole } from '@shared/index';

export interface AdminUser {
  name: string;
  email: string;
  role: StaffRole;
  department: string;
}

interface AuthState {
  user: AdminUser | null;
  login: (email: string, password: string) => Promise<AdminUser>;
  logout: () => void;
}

const STORAGE_KEY = 'amt.admin.session';

/**
 * Prototype accounts. There is no real authentication here — any well-formed
 * email with a non-empty password signs in, and a known email picks up its
 * seeded role.
 */
export const DEMO_ACCOUNTS: AdminUser[] = [
  {
    name: 'R. Thirumurugan',
    email: 'admin@azhaganmurugan.org',
    role: 'super-admin',
    department: 'Temple Administration',
  },
  {
    name: 'S. Anbarasu',
    email: 'crowd@azhaganmurugan.org',
    role: 'crowd-officer',
    department: 'Crowd Control',
  },
  {
    name: 'K. Vijayalakshmi',
    email: 'accounts@azhaganmurugan.org',
    role: 'accounts',
    department: 'Accounts',
  },
  {
    name: 'Sivasri Ganesan Gurukkal',
    email: 'priest@azhaganmurugan.org',
    role: 'priest',
    department: 'Poojas & Rituals',
  },
];

function readSession(): AdminUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AdminUser) : null;
  } catch {
    return null;
  }
}

function writeSession(user: AdminUser | null): void {
  try {
    if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Session simply will not survive a reload.
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  user: readSession(),

  login: async (email, password) => {
    await new Promise((resolve) => setTimeout(resolve, 900));
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('INVALID_EMAIL');
    if (!password) throw new Error('INVALID_PASSWORD');

    const known = DEMO_ACCOUNTS.find((a) => a.email.toLowerCase() === email.toLowerCase());
    const user: AdminUser = known ?? {
      name: email.split('@')[0].replace(/[._]/g, ' '),
      email,
      role: 'crowd-officer',
      department: 'Crowd Control',
    };

    writeSession(user);
    set({ user });
    return user;
  },

  logout: () => {
    writeSession(null);
    set({ user: null });
  },
}));

/** Which nav sections each role may see. */
export const ROLE_PERMISSIONS: Record<StaffRole, string[]> = {
  'super-admin': ['*'],
  'crowd-officer': ['/', '/crowd', '/cctv', '/queue', '/bookings', '/notifications'],
  accounts: ['/', '/events', '/campaigns', '/donations', '/seva', '/annadanam', '/reports'],
  priest: ['/', '/campaigns', '/operations', '/seva', '/events', '/annadanam'],
  volunteer: ['/', '/annadanam', '/events'],
};

export function canAccess(role: StaffRole, path: string): boolean {
  const allowed = ROLE_PERMISSIONS[role];
  if (allowed.includes('*')) return true;
  return allowed.some((p) => path === p || (p !== '/' && path.startsWith(p)));
}
