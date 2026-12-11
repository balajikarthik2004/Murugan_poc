import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { TEMPLE } from '@shared/index';
import { useLocalisedField } from '@/hooks';
import { cn } from '@/lib/cn';
import { AccessibilityMenu, LanguageSwitcher, TempleLogo } from '@/components/common';
import { AccountButton } from './AccountButton';

const PRIMARY_LINKS = [
  { to: '/darshan', key: 'nav.darshan', hash: '' },
  { to: '/seva', key: 'hub.nav.poojas', hash: '' },
  { to: '/events', key: 'nav.events', hash: '' },
  { to: '/#about', key: 'landing.aboutNav', hash: 'about' },
  { to: '/contact', key: 'hub.nav.visit', hash: '' },
];

const SHEET_GROUPS = [
  {
    titleKey: 'hub.nav.groupWorship',
    links: [
      { to: '/darshan', key: 'nav.darshan' },
      { to: '/seva', key: 'hub.nav.pooja' },
      { to: '/events', key: 'nav.events' },
      { to: '/marriage', key: 'hub.nav.marriage' },
      { to: '/crowd', key: 'nav.crowd' },
    ],
  },
  {
    titleKey: 'hub.nav.groupGiving',
    links: [
      { to: '/donate', key: 'nav.donate' },
      { to: '/annadanam', key: 'nav.annadanam' },
      { to: '/account/store', key: 'hub.nav.store' },
    ],
  },
  {
    titleKey: 'footer.about',
    links: [
      { to: '/temple', key: 'landing.aboutNav' },
      { to: '/gallery', key: 'nav.gallery' },
      { to: '/contact', key: 'nav.contact' },
      { to: '/notifications', key: 'nav.notifications' },
    ],
  },
];

export function Header() {
  const { t } = useTranslation();
  const localised = useLocalisedField();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const landing = location.pathname === '/';
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => setMenuOpen(false), [location.pathname, location.hash]);

  function handleSectionLink(event: React.MouseEvent<HTMLAnchorElement>, hash: string) {
    if (!hash) return;
    event.preventDefault();
    setMenuOpen(false);
    if (landing) {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      window.history.replaceState(null, '', `/#${hash}`);
    } else {
      navigate(`/#${hash}`);
    }
  }

  return (
    <motion.header
      initial={landing && !prefersReducedMotion ? { y: -28, opacity: 0 } : false}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, delay: landing ? 0.45 : 0, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        landing
          ? 'fixed inset-x-0 top-3 z-50 px-4 sm:px-6'
          : 'sticky top-0 z-40 border-b border-line/80 bg-[#FBF6EE]/95 backdrop-blur-md supports-[backdrop-filter]:bg-[#FBF6EE]/88',
      )}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !menuOpen || event.defaultPrevented) return;
        setMenuOpen(false);
        menuButton.current?.focus();
      }}
    >
      <div
        className={cn(
          'mx-auto flex w-full items-center justify-between gap-3 lg:gap-6',
          landing
            ? 'min-h-[3.75rem] max-w-[82rem] rounded-full border border-[#D99628]/50 bg-[#FFFFFF] px-5 py-1.5 shadow-[0_14px_38px_-12px_rgba(11,48,38,0.35)] max-[420px]:gap-2 max-[420px]:px-3 sm:px-7'
            : 'min-h-[4.25rem] max-w-[82rem] px-5 py-2',
        )}
      >
        {/* ------------------------------------------------- Brand lockup */}
        <Link
          to="/"
          className="flex min-w-0 items-center gap-2.5 lg:gap-3"
          aria-label={localised(TEMPLE, 'name')}
          onClick={() => setMenuOpen(false)}
        >
          <TempleLogo
            size="lg"
            rounded="rounded-full"
            className="h-10 w-10 shrink-0 ring-1 ring-temple-gold/55 lg:h-11 lg:w-11"
          />
          <span className={cn('min-w-0', landing && 'max-[420px]:hidden')}>
            <span className="block truncate font-display text-[0.95rem] font-semibold leading-tight tracking-tight text-[#102E27] sm:text-[1.08rem] [&:lang(ta)]:font-tamil">
              {localised(TEMPLE, 'name')}
            </span>
            <span className="mt-[0.12rem] block text-[0.58rem] font-bold uppercase leading-none tracking-[0.22em] text-[#BF8128] [&:lang(ta)]:tracking-normal">
              {t('landing.city')}
            </span>
          </span>
        </Link>

        {/* -------------------------------------------------- Primary nav */}
        <nav
          className="hidden shrink-0 items-center gap-1 lg:flex"
          aria-label={t('landing.navigate')}
        >
          {PRIMARY_LINKS.map((link) =>
            link.hash ? (
              <a
                key={link.to}
                href={link.to}
                onClick={(e) => handleSectionLink(e, link.hash)}
                className={cn(
                  'relative whitespace-nowrap rounded-lg px-3.5 py-2 text-[0.875rem] font-medium text-[#102E27] transition-colors hover:bg-[#042A20]/[0.05] hover:text-[#042A20]',
                  landing &&
                    location.hash === `#${link.hash}` &&
                    'font-semibold text-[#042A20] after:absolute after:inset-x-3.5 after:bottom-1 after:h-px after:bg-[#BF8128]',
                )}
              >
                {t(link.key)}
              </a>
            ) : (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    'relative whitespace-nowrap rounded-lg px-3.5 py-2 text-[0.875rem] font-medium text-[#102E27] transition-colors hover:bg-[#042A20]/[0.05] hover:text-[#042A20]',
                    isActive &&
                      'font-semibold text-[#042A20] after:absolute after:inset-x-3.5 after:bottom-1 after:h-px after:bg-[#BF8128]',
                  )
                }
              >
                {t(link.key)}
              </NavLink>
            ),
          )}
        </nav>

        {/* ------------------------------------------------------ Actions */}
        <div className="flex shrink-0 items-center gap-2 lg:gap-2.5">
          <LanguageSwitcher inline />
          <AccountButton compactOnSmallScreens={landing} />
          <button
            ref={menuButton}
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            aria-label={menuOpen ? t('a11y.closeMenu') : t('a11y.openMenu')}
            aria-expanded={menuOpen}
            aria-controls="temple-site-menu"
            className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-ivory-hi text-temple-deep transition-colors hover:bg-ivory-lo lg:hidden"
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* --------------------------------------------------- Full menu (mobile/tablet) */}
      <nav
        id="temple-site-menu"
        hidden={!menuOpen}
        aria-label={t('a11y.openMenu')}
        className="max-h-[78dvh] overflow-auto border-t border-line bg-ivory-hi lg:hidden"
      >
        <div className="mx-auto grid w-full max-w-[82rem] gap-x-8 gap-y-5 px-5 py-6 sm:grid-cols-3">
          {SHEET_GROUPS.map((group) => (
            <div key={group.titleKey}>
              <p className="eyebrow-gold mb-2">{t(group.titleKey)}</p>
              <ul className="space-y-0.5">
                {group.links.map((link) => (
                  <li key={link.to + link.key}>
                    <NavLink
                      to={link.to}
                      onClick={() => setMenuOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          'block rounded-lg px-2.5 py-2 text-sm font-semibold text-temple-deep transition-colors hover:bg-ivory-lo',
                          isActive && 'bg-temple-gold-100',
                        )
                      }
                    >
                      {t(link.key)}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-line/70 px-5 py-3">
          <AccountButton />
          <AccessibilityMenu />
        </div>
      </nav>
    </motion.header>
  );
}
