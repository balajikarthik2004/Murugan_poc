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
  { to: '/marriage', key: 'marriage.title' },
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
  const showLink = (link: { to: string }) => !landing || link.to !== '/crowd';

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
      <div className="mx-auto flex min-h-16 w-full max-w-[100rem] items-center justify-between gap-2 px-3.5 py-2 sm:px-7 lg:min-h-[4.375rem] lg:gap-4 lg:px-[4%]">
        <Link to="/" className="flex min-w-0 items-center gap-2 lg:gap-3 xl:w-[22%] xl:shrink-0 [&>picture]:shrink-0" onClick={() => setMenuOpen(false)}>
          <TempleLogo size="lg" rounded="rounded-full" className="h-10 w-10 ring-1 ring-temple-gold/40 max-[360px]:h-9 max-[360px]:w-9 lg:h-12 lg:w-12" />
          <span className="min-w-0">
            <span className="block font-display text-[.84rem] font-bold leading-[1.4] tracking-tight text-ink [overflow-wrap:anywhere] max-[360px]:text-xs sm:text-lg [&:lang(ta)]:font-tamil [&:lang(ta)]:tracking-normal">
              {localised(TEMPLE, 'name')}
            </span>
            <span className="mt-0.5 block text-[.59rem] font-bold uppercase leading-normal tracking-[0.2em] text-[#a64c00] lg:text-xs [&:lang(ta)]:tracking-normal">
              {t('landing.city')}
            </span>
          </span>
        </Link>

        <nav className="hidden min-w-0 flex-1 flex-wrap items-center justify-center gap-x-1 border-s border-temple-gold/55 ps-3 xl:flex 2xl:gap-x-3" aria-label={t('landing.navigate')}>
          {[...PRIMARY_LINKS.filter(showLink), landing ? ABOUT_LINK : DONATE_LINK].map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => cn(
                'max-w-full shrink-0 rounded-md px-2 py-1.5 text-center text-sm font-semibold leading-[1.45] text-temple-deep [overflow-wrap:anywhere] hover:bg-temple-deep/5',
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
          {ALL_LINKS.filter(showLink).map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => cn(
                'min-w-0 rounded-lg px-3 py-2.5 text-sm font-semibold leading-[1.45] text-temple-deep [overflow-wrap:anywhere] hover:bg-ivory-lo',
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
