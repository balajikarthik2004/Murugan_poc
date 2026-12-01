import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, X } from 'lucide-react';
import { TEMPLE } from '@shared/index';
import { useLocalisedField } from '@/hooks';
import { cn } from '@/lib/cn';
import { AccessibilityMenu, LanguageSwitcher, TempleLogo } from '@/components/common';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { AccountButton } from './AccountButton';

const PRIMARY_LINKS = [
  { to: '/darshan', key: 'nav.darshan' },
  { to: '/crowd', key: 'nav.crowd' },
  { to: '/events', key: 'nav.events' },
  { to: '/seva', key: 'nav.seva' },
];

const ABOUT_LINK = { to: '/temple', key: 'landing.aboutNav' };
const DONATE_LINK = { to: '/donate', key: 'nav.donate' };

const ALL_LINKS = [
  ...PRIMARY_LINKS,
  ABOUT_LINK,
  DONATE_LINK,
  { to: '/annadanam', key: 'nav.annadanam' },
  { to: '/gallery', key: 'nav.gallery' },
  { to: '/notifications', key: 'nav.notifications' },
  { to: '/contact', key: 'nav.contact' },
];

export function Header() {
  const { t } = useTranslation();
  const localised = useLocalisedField();
  const signedIn = useDevoteeAuthStore((state) => state.profile !== null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const landing = location.pathname === '/';

  useEffect(() => setMenuOpen(false), [location.pathname]);

  return (
    <header
      className={cn('sticky top-0 z-40 border-b border-line/65 bg-ivory', landing && 'bg-[#f9f2e7]')}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !menuOpen || event.defaultPrevented) return;
        setMenuOpen(false);
        menuButton.current?.focus();
      }}
    >
      <div className="mx-auto flex min-h-16 w-full max-w-[100rem] items-center justify-between gap-2 px-3.5 py-2 sm:px-7 lg:min-h-[4.375rem] lg:gap-6 lg:px-[4%]">
        <Link to="/" className="flex min-w-0 items-center gap-2 lg:gap-5 [&>picture]:shrink-0" onClick={() => setMenuOpen(false)}>
          <TempleLogo size="lg" rounded="rounded-full" className="h-10 w-10 ring-1 ring-temple-gold/40 max-[360px]:h-9 max-[360px]:w-9 lg:h-12 lg:w-12" />
          <span className="min-w-0 leading-tight">
            <span className="block break-words font-display text-[.84rem] font-bold tracking-tight text-ink max-[360px]:text-xs sm:text-lg">
              {localised(TEMPLE, 'name')}
            </span>
            <span className="block text-[.59rem] font-bold uppercase tracking-[0.2em] text-[#a64c00] lg:text-xs">
              {t('landing.city')}
            </span>
          </span>
        </Link>

        <nav className="hidden min-w-0 flex-1 items-center justify-center gap-1 border-s border-temple-gold/55 ps-4 xl:flex 2xl:gap-4" aria-label={t('landing.navigate')}>
          {[...PRIMARY_LINKS, landing ? ABOUT_LINK : DONATE_LINK].map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => cn(
                'rounded-md px-2.5 py-2 text-center text-sm font-semibold text-temple-deep hover:bg-temple-deep/5',
                isActive && 'underline decoration-temple-gold underline-offset-8',
              )}
            >
              {t(link.key)}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <LanguageSwitcher inline={landing} />
          {!landing && <AccessibilityMenu />}
          <AccountButton />
          <button
            ref={menuButton}
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            aria-label={menuOpen ? t('a11y.closeMenu') : t('a11y.openMenu')}
            aria-expanded={menuOpen}
            aria-controls="temple-site-menu"
            className="grid h-11 w-10 place-items-center rounded-lg text-temple-deep hover:bg-temple-deep/5"
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <nav id="temple-site-menu" hidden={!menuOpen} aria-label={t('a11y.openMenu')} className="max-h-[75dvh] overflow-auto border-t border-line bg-ivory-hi">
        <div className="container-wide grid grid-cols-2 gap-1 py-3 sm:grid-cols-3 lg:grid-cols-5">
          {ALL_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => cn(
                'rounded-lg px-3 py-2.5 text-sm font-semibold text-temple-deep hover:bg-ivory-lo',
                isActive && 'bg-temple-gold-100',
              )}
            >
              {t(link.key)}
            </NavLink>
          ))}
          {!signedIn && <Link to="/signin" className="rounded-lg px-3 py-2.5 text-sm font-semibold text-temple-deep hover:bg-ivory-lo sm:hidden">{t('account.signIn')}</Link>}
        </div>
        {landing && (
          <div className="container-wide flex gap-2 pb-3">
            <LanguageSwitcher compact />
            <AccessibilityMenu />
          </div>
        )}
      </nav>
    </header>
  );
}
