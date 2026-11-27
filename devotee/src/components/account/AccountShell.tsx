import type { ReactNode } from 'react';
import { NavLink, Navigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  BellRing,
  CreditCard,
  Gauge,
  HeartHandshake,
  LogOut,
  Ticket,
  UserRound,
  UtensilsCrossed,
} from 'lucide-react';
import { planFor } from '@shared/index';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { useLocalisedField } from '@/hooks';
import { Badge, Button } from '@/components/ui';
import { cn } from '@/lib/cn';

export const ACCOUNT_NAV = [
  { to: '/account', key: 'account.navDashboard', Icon: Gauge, end: true },
  { to: '/account/bookings', key: 'account.navBookings', Icon: Ticket, end: false },
  { to: '/account/donations', key: 'account.navDonations', Icon: HeartHandshake, end: false },
  { to: '/account/membership', key: 'account.navMembership', Icon: CreditCard, end: false },
  { to: '/account/annadanam', key: 'account.navAnnadanam', Icon: UtensilsCrossed, end: false },
  { to: '/account/profile', key: 'account.navProfile', Icon: UserRound, end: false },
  { to: '/account/alerts', key: 'account.navAlerts', Icon: BellRing, end: false },
];

/**
 * The signed-in devotee area.
 *
 * Guards the route, then frames every account page with the same identity card
 * and menu — a sidebar from `lg`, a scrolling tab strip below it.
 */
export function AccountShell({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const location = useLocation();
  const profile = useDevoteeAuthStore((s) => s.profile);
  const signOut = useDevoteeAuthStore((s) => s.signOut);
  const localised = useLocalisedField();

  if (!profile) {
    return <Navigate to="/signin" state={{ from: location.pathname }} replace />;
  }

  const plan = planFor(profile.membership.tier);
  const tierTone =
    profile.membership.status === 'expired'
      ? 'crimson'
      : profile.membership.status === 'expiring'
        ? 'saffron'
        : profile.membership.tier === 'devotee'
          ? 'neutral'
          : 'gold';

  return (
    <div className="bg-ivory pb-24 lg:pb-0">
      {/* Identity banner */}
      <div className="bg-green-gradient">
        <div className="container-wide flex flex-wrap items-center gap-4 py-7 sm:py-9">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gold-gradient font-display text-xl font-bold text-temple-deep-900 shadow-card">
            {profile.avatarInitials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-2xs font-bold uppercase tracking-eyebrow text-temple-gold-300">
              {t('account.welcome')}
            </p>
            <h1 className="truncate font-display text-xl font-semibold text-ivory sm:text-2xl">
              {profile.name}
            </h1>
            <p className="mt-0.5 font-mono text-2xs text-ivory/55">{profile.devoteeId}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone={tierTone}>{localised(plan, 'name')}</Badge>
            <Button
              size="sm"
              variant="outline"
              className="border-ivory/25 bg-ivory/10 text-ivory hover:border-ivory/50 hover:bg-ivory/20"
              leftIcon={<LogOut className="h-4 w-4" />}
              onClick={signOut}
            >
              <span className="hidden sm:inline">{t('account.signOut')}</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="container-wide grid gap-7 py-8 lg:grid-cols-[14rem_minmax(0,1fr)] lg:py-10">
        {/* Desktop menu */}
        <nav className="hidden lg:block" aria-label={t('account.menuLabel')}>
          <ul className="sticky top-28 space-y-1">
            {ACCOUNT_NAV.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'relative flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors',
                      isActive
                        ? 'bg-temple-deep text-ivory shadow-card'
                        : 'text-ink-soft hover:bg-ivory-lo hover:text-temple-deep',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <item.Icon
                        className={cn('h-4 w-4 shrink-0', isActive && 'text-temple-gold-300')}
                        aria-hidden
                      />
                      {t(item.key)}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Mobile menu */}
        <nav
          className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 lg:hidden"
          aria-label={t('account.menuLabel')}
        >
          {ACCOUNT_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors',
                  isActive
                    ? 'border-temple-deep bg-temple-deep text-ivory'
                    : 'border-line bg-ivory-hi text-ink-soft',
                )
              }
            >
              <item.Icon className="h-3.5 w-3.5" aria-hidden />
              {t(item.key)}
            </NavLink>
          ))}
        </nav>

        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
