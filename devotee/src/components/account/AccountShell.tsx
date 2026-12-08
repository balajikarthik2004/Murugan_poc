import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Bell,
  CalendarRange,
  ChevronRight,
  ClipboardList,
  CreditCard,
  FileText,
  Flame,
  Globe,
  HandCoins,
  Home,
  LayoutGrid,
  LogOut,
  MapPin,
  Menu,
  ShoppingBag,
  Ticket,
  UserRound,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { DENSITY_COLORS, planFor } from '@shared/index';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { useCartStore } from '@/store/cartStore';
import { useLiveCrowd, useLocalisedField } from '@/hooks';
import { GopuramIcon, LanguageSwitcher, TempleLogo } from '@/components/common';
import { cn } from '@/lib/cn';

export interface HubLink {
  to: string;
  key: string;
  Icon: typeof LayoutGrid;
  end?: boolean;
}

export const HUB_LINKS: HubLink[] = [
  { to: '/account', key: 'dashboard', Icon: LayoutGrid, end: true },
  { to: '/account/darshan', key: 'darshan', Icon: Ticket },
  { to: '/account/pooja', key: 'pooja', Icon: Flame },
  { to: '/account/calendar', key: 'calendar', Icon: CalendarRange },
  { to: '/account/donations', key: 'give', Icon: HandCoins },
  { to: '/account/annadanam', key: 'annadanam', Icon: UtensilsCrossed },
  { to: '/account/store', key: 'store', Icon: ShoppingBag },
  { to: '/account/bookings', key: 'bookings', Icon: ClipboardList },
  { to: '/account/membership', key: 'membership', Icon: CreditCard },
];

export const ACCOUNT_NAV = HUB_LINKS;

const MOBILE_TABS: HubLink[] = [
  { to: '/account', key: 'dashboard', Icon: LayoutGrid, end: true },
  { to: '/account/darshan', key: 'darshan', Icon: Ticket },
  { to: '/account/pooja', key: 'pooja', Icon: Flame },
  { to: '/account/donations', key: 'give', Icon: HandCoins },
  { to: '/account/store', key: 'store', Icon: ShoppingBag },
];

/* --------------------------------------------------------------- The rail */

function Rail({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation();
  const basketCount = useCartStore((s) => s.lines.reduce((sum, l) => sum + l.quantity, 0));

  return (
    <div className="omg-rail flex h-full flex-col overflow-hidden">
      {/* ------------------------------------------------ Brand lockup */}
      <Link
        to="/"
        onClick={onNavigate}
        className="flex shrink-0 items-center gap-3 px-4 pb-4 pt-5"
      >
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[11px] bg-white p-0.5 shadow-sm">
          <TempleLogo size="md" rounded="rounded-[9px]" className="h-full w-full" />
        </span>
        <span className="min-w-0 leading-none">
          <span className="omg-heading block text-[15px] font-extrabold tracking-wide text-white">
            AZHAGAN
          </span>
          <span className="mt-1 block text-[9.5px] font-bold uppercase tracking-[0.24em] text-[#C48437]">
            MURUGAN
          </span>
        </span>
      </Link>

      {/* --------------------------------------------------- Nav items */}
      <nav
        className="no-scrollbar relative z-10 min-h-0 flex-1 overflow-y-auto px-3 py-1"
        aria-label={t('account.menuLabel')}
      >
        <ul className="space-y-[3.5px]">
          {HUB_LINKS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                onClick={onNavigate}
                title={t(`hub.navDesc.${item.key}`)}
                className="omg-nav-item"
              >
                <item.Icon className="h-[17px] w-[17px] shrink-0 opacity-90" aria-hidden />
                <span className="min-w-0 flex-1 truncate">{t(`hub.nav.${item.key}`)}</span>
                {item.to === '/account/store' && basketCount > 0 && (
                  <span className="shrink-0 rounded-full bg-white/20 px-1.5 py-0.5 num text-[10px] font-bold text-white">
                    {basketCount}
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* ---------------------- Bottom Om Saravana Bhava Vel card */}
      <div className="shrink-0 px-3 pb-7 pt-2">
        <div className="relative h-[86px] overflow-hidden rounded-[14px] border border-[#D99628]/50 bg-[#092C22] shadow-[0_8px_20px_-8px_rgba(0,0,0,0.45)]">
          <img
            src="/assets/temple/sidebar-vel-banner.jpg"
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-left"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(9,44,34,0) 24%, rgba(9,44,34,0.82) 48%, rgba(9,44,34,0.96) 66%, #092C22 100%)',
            }}
          />
          <div className="absolute inset-y-0 right-0 z-10 flex w-[58%] flex-col items-center justify-center pr-2.5 text-center">
            <div className="flex w-full items-center justify-center gap-1.5" aria-hidden>
              <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#E5B869]/85" />
              <svg viewBox="0 0 16 20" className="h-3.5 w-3 text-[#E5B869]" fill="currentColor">
                <path d="M8 1C10.8 4.8 11.4 8.2 8 11.6C4.6 8.2 5.2 4.8 8 1Z" />
                <rect x="7.2" y="11.2" width="1.6" height="7.5" rx="0.8" />
                <circle cx="8" cy="7" r="1.2" fill="#092C22" />
              </svg>
              <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#E5B869]/85" />
            </div>
            <p className="mt-1.5 font-serif text-[12.5px] italic leading-tight tracking-wide text-[#FAF6F0] drop-shadow-sm">
              Om Saravana Bhava
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------------------------- Topbar avatar menu */

function ProfileMenu() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const profile = useDevoteeAuthStore((s) => s.profile)!;
  const signOut = useDevoteeAuthStore((s) => s.signOut);
  const localised = useLocalisedField();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const plan = planFor(profile.membership.tier);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t('account.myAccount')}
        className="grid h-9 w-9 place-items-center rounded-full bg-[#0B2F25] text-xs font-bold text-[#FAF6F0] ring-2 ring-[#C48437]/75 transition-transform hover:scale-[1.03]"
      >
        {profile.avatarInitials}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-[#E8E2D5] bg-white shadow-[0_18px_40px_-14px_rgba(11,47,37,0.28)]"
        >
          <div className="border-b border-[#E8E2D5] bg-[#FAF6F0] px-4 py-3">
            <p className="truncate text-sm font-bold text-[#0B2F25]">{profile.name}</p>
            <p className="mt-0.5 code text-[11px] text-[#756E65]">{profile.devoteeId}</p>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-[#C48437]">
              {localised(plan, 'name')}
            </p>
          </div>

          <ul className="p-1.5 text-sm">
            {[
              { to: '/account/profile', label: t('hub.nav.profile'), Icon: UserRound },
              { to: '/account/bookings', label: t('hub.nav.bookings'), Icon: ClipboardList },
              { to: '/account/receipts', label: t('hub.give.receipts'), Icon: FileText },
              { to: '/account/membership', label: t('hub.nav.membership'), Icon: CreditCard },
              { to: '/account/alerts', label: t('hub.nav.alerts'), Icon: Bell },
              { to: '/', label: t('nav.home'), Icon: Globe },
            ].map(({ to, label, Icon }) => (
              <li key={to}>
                <Link
                  to={to}
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 font-medium text-[#1D212B] transition-colors hover:bg-[#FAF6F0] hover:text-[#0B2F25]"
                >
                  <Icon className="h-4 w-4 text-[#C48437]" aria-hidden />
                  {label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="border-t border-[#E8E2D5] p-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                signOut();
                setOpen(false);
                navigate('/');
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#B51F19] transition-colors hover:bg-[#FDECEA]"
            >
              <LogOut className="h-4 w-4" aria-hidden />
              {t('account.signOut')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------- The shell */

export function AccountShell({ children, titleKey }: { children?: ReactNode; titleKey?: string }) {
  const { t } = useTranslation();
  const location = useLocation();
  const profile = useDevoteeAuthStore((s) => s.profile);
  const basketCount = useCartStore((s) => s.lines.reduce((sum, l) => sum + l.quantity, 0));
  const { snapshot } = useLiveCrowd();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => setDrawerOpen(false), [location.pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  if (!profile) {
    return <Navigate to="/signin" state={{ from: location.pathname }} replace />;
  }

  const isDashboard = location.pathname === '/account';
  const active = HUB_LINKS.find((l) =>
    l.end ? location.pathname === l.to : location.pathname.startsWith(l.to),
  );
  const heading =
    titleKey ??
    (active
      ? `hub.nav.${active.key}`
      : location.pathname.includes('/profile')
        ? 'hub.nav.profile'
        : location.pathname.includes('/alerts')
          ? 'hub.nav.alerts'
          : location.pathname.includes('/receipts')
            ? 'hub.give.receipts'
            : 'hub.nav.dashboard');

  return (
    <div className="omg-hub min-h-screen lg:flex">
      {/* ----------------------------------------------- Desktop sidebar */}
      <aside className="sticky top-0 z-30 hidden h-screen w-[236px] shrink-0 lg:block">
        <Rail />
      </aside>

      {/* ---------------------------------------------- Phone drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label={t('a11y.closeMenu')}
            className="absolute inset-0 bg-[#0B2F25]/65 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="absolute inset-y-0 start-0 w-[236px] max-w-[82vw]">
            <Rail onNavigate={() => setDrawerOpen(false)} />
          </div>
        </div>
      )}

      <div className="relative flex min-w-0 flex-1 flex-col">
        {/* -------------------------------------------- Mobile topbar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 bg-[#0B2F25] px-4 py-3 text-white shadow-md lg:hidden">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={t('a11y.openMenu')}
              aria-expanded={drawerOpen}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-white"
            >
              {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link to="/account" className="flex min-w-0 items-center gap-2">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white p-0.5">
                <TempleLogo size="sm" rounded="rounded-md" className="h-full w-full" />
              </span>
              <span className="omg-heading truncate text-sm font-bold text-white">
                Azhagan Dashboard
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <LanguageSwitcher compact className="border-white/20 bg-white/10 text-white [&_svg]:text-[#C48437]" />
            <Link
              to="/account/alerts"
              aria-label={t('hub.nav.alerts')}
              className="relative grid h-9 w-9 place-items-center rounded-full bg-white/10 text-white"
            >
              <Bell className="h-4 w-4" aria-hidden />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#E22E26]" />
            </Link>
            <ProfileMenu />
          </div>
        </header>

        {/* -------------------------------------------- Desktop topbar */}
        <header className="hidden items-center justify-between gap-4 px-7 pt-4 pb-2 lg:flex">
          {isDashboard ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="omg-pill inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium text-[#1D212B]">
                <MapPin className="h-3.5 w-3.5 text-[#C48437]" aria-hidden />
                Tamil Nadu · {t('landing.city')}
              </span>
              <span className="omg-pill inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium text-[#1D212B]">
                <GopuramIcon className="h-3.5 w-3.5 text-[#C48437]" aria-hidden />
                {t('home.heroTitle')}
              </span>
              <Link
                to="/crowd"
                className="omg-pill inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold text-[#0B2F25] transition-colors hover:border-[#0B2F25]/40"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: DENSITY_COLORS[snapshot.overallDensity] }}
                />
                {t(`density.${snapshot.overallDensity}`)} · ~{snapshot.estimatedWaitMin}m
              </Link>
            </div>
          ) : (
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs">
              <Link
                to="/account"
                className="inline-flex items-center gap-1 font-medium text-[#756E65] transition-colors hover:text-[#0B2F25]"
              >
                <Home className="h-3.5 w-3.5" aria-hidden />
                {t('hub.nav.dashboard')}
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-[#756E65]" aria-hidden />
              <span className="font-semibold text-[#0B2F25]">{t(heading)}</span>
            </nav>
          )}

          <div className="flex shrink-0 items-center gap-2.5">
            <Link
              to="/account/store"
              aria-label={t('hub.store.basket')}
              className="omg-pill relative grid h-9 w-9 place-items-center text-[#0B2F25] transition-colors hover:border-[#C48437]"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden />
              {basketCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-[#C48437] px-1 num text-[10px] font-bold text-white">
                  {basketCount}
                </span>
              )}
            </Link>
            <LanguageSwitcher className="rounded-full border-[#E8E2D5] bg-white px-3 py-1.5 text-xs text-[#1D212B] shadow-xs" />
            <Link
              to="/account/alerts"
              aria-label={t('hub.nav.alerts')}
              className="omg-pill relative grid h-9 w-9 place-items-center text-[#0B2F25] transition-colors hover:border-[#C48437]"
            >
              <Bell className="h-4 w-4" aria-hidden />
              <span className="absolute -right-0.5 -top-0.5 grid h-4 w-4 place-items-center rounded-full bg-[#E22E26] num text-[9px] font-bold text-white">
                1
              </span>
            </Link>
            <ProfileMenu />
          </div>
        </header>

        {/* ----------------------------------------------- Main content */}
        <main className="relative z-10 min-w-0 flex-1 px-4 py-4 pb-24 sm:px-6 lg:px-7 lg:py-4 lg:pb-12">
          {children ?? <Outlet />}
        </main>

        {/* Faint Om watermark on bottom-right matching omg-devi canvas */}
        <span
          aria-hidden="true"
          className="pointer-events-none fixed bottom-4 right-6 z-0 hidden select-none font-serif text-[7rem] leading-none text-[#0B2F25]/[0.035] lg:block"
        >
          ॐ
        </span>

        {/* ----------------------------------------- Mobile bottom bar */}
        <nav
          aria-label="Primary"
          className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E8E2D5] bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_24px_-12px_rgba(11,47,37,0.2)] backdrop-blur-lg lg:hidden"
        >
          <ul className="grid grid-cols-5">
            {MOBILE_TABS.map(({ to, key, Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    cn(
                      'flex flex-col items-center gap-0.5 px-1 py-2 text-[10px] font-semibold transition-colors',
                      isActive ? 'text-[#0B2F25]' : 'text-[#756E65]',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={cn(
                          'grid h-7 w-7 place-items-center rounded-lg transition-colors',
                          isActive ? 'bg-[#C48437] text-white' : 'text-[#756E65]',
                        )}
                      >
                        <Icon className="h-4 w-4" aria-hidden />
                      </span>
                      <span className="truncate">{t(`hub.nav.${key}`)}</span>
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
