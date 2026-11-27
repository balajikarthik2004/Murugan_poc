import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, MapPin, Menu, X } from 'lucide-react';
import { TEMPLE } from '@shared/index';
import { useLanguage, useLiveCrowd } from '@/hooks';
import { cn } from '@/lib/cn';
import { AccessibilityMenu, LanguageSwitcher, TempleLogo } from '@/components/common';
import { ButtonLink, LiveBadge } from '@/components/ui';
import { AccountButton } from './AccountButton';

const PRIMARY_LINKS = [
  { to: '/darshan', key: 'nav.darshan' },
  { to: '/crowd', key: 'nav.crowd' },
  { to: '/events', key: 'nav.events' },
  { to: '/seva', key: 'nav.seva' },
  { to: '/donate', key: 'nav.donate' },
];

const SECONDARY_LINKS = [
  { to: '/temple', key: 'nav.temple' },
  { to: '/annadanam', key: 'nav.annadanam' },
  { to: '/gallery', key: 'nav.gallery' },
  { to: '/notifications', key: 'nav.notifications' },
  { to: '/contact', key: 'nav.contact' },
];

export function Header() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { snapshot } = useLiveCrowd();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [location.pathname]);

  const templeName = language === 'ta' ? TEMPLE.nameTA : language === 'hi' ? TEMPLE.nameHI : TEMPLE.name;

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b transition-all duration-300',
        scrolled
          ? 'border-line bg-ivory/90 shadow-card backdrop-blur-xl'
          : 'border-transparent bg-ivory',
      )}
    >
      {/* Utility strip — timings and language, above the main bar. */}
      <div className="hidden bg-temple-deep text-ivory lg:block">
        <div className="container-wide flex h-9 items-center justify-between gap-4 text-2xs">
          <span className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-slate-rail">
              <Clock className="h-3 w-3 text-temple-gold" aria-hidden />
              {TEMPLE.timings.morning.open} – {TEMPLE.timings.morning.close} ·{' '}
              {TEMPLE.timings.evening.open} – {TEMPLE.timings.evening.close}
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-rail">
              <MapPin className="h-3 w-3 text-temple-gold" aria-hidden />
              {TEMPLE.address.line2} · {TEMPLE.address.pincode}
            </span>
          </span>
          <span className="flex items-center gap-2">
            <LanguageSwitcher compact />
            <AccessibilityMenu />
          </span>
        </div>
      </div>

      <div className="container-wide flex min-h-16 items-center justify-between gap-3 py-2 lg:min-h-[4.5rem]">
        <Link to="/" className="group flex shrink-0 items-center gap-3">
          <TempleLogo
            size="md"
            className="shadow-card ring-1 ring-temple-gold/40 transition-transform duration-300 group-hover:scale-105"
          />
          <span className="flex max-w-[10rem] flex-col leading-tight sm:max-w-[15rem] xl:max-w-[18rem]">
            <span className="line-clamp-2 font-display text-sm font-bold leading-snug tracking-tight text-temple-deep sm:text-base xl:text-lg">
              {templeName}
            </span>
            <span className="hidden whitespace-nowrap text-[0.625rem] font-bold uppercase tracking-[0.16em] text-temple-gold-700 sm:block">
              Hosur · Hilltop Shrine
            </span>
          </span>
        </Link>

        <nav className="hidden min-w-0 items-center gap-0.5 xl:flex" aria-label="Primary">
          {PRIMARY_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  'relative whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-semibold transition-colors',
                  isActive
                    ? 'text-temple-deep'
                    : 'text-ink-soft hover:bg-temple-deep/[0.05] hover:text-temple-deep',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {t(link.key)}
                  {/* Gold underline marks the current page — the single
                      selected-navigation accent, matching the admin rail. */}
                  <span
                    className={cn(
                      'absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-temple-gold transition-opacity',
                      isActive ? 'opacity-100' : 'opacity-0',
                    )}
                    aria-hidden
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <Link
            to="/crowd"
            className="hidden 2xl:block"
            aria-label={`${t('crowd.overall')}: ${t(`density.${snapshot.overallDensity}`)}`}
          >
            <LiveBadge label={t(`density.${snapshot.overallDensity}`)} />
          </Link>

          <ButtonLink to="/darshan" size="sm" variant="secondary" className="hidden md:inline-flex">
            {t('nav.darshan')}
          </ButtonLink>

          <AccountButton />

          <span className="lg:hidden">
            <LanguageSwitcher compact />
          </span>
          <span className="lg:hidden">
            <AccessibilityMenu />
          </span>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? t('a11y.closeMenu') : t('a11y.openMenu')}
            aria-expanded={menuOpen}
            className="rounded-lg p-2 text-temple-deep transition-colors hover:bg-temple-deep/[0.06]"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-line bg-ivory-hi"
          >
            <nav
              className="container-wide grid grid-cols-2 gap-1 py-4 sm:grid-cols-3"
              aria-label="All pages"
            >
              {[...PRIMARY_LINKS, ...SECONDARY_LINKS].map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    cn(
                      'rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors',
                      isActive
                        ? 'bg-temple-gold-100 text-temple-gold-700'
                        : 'text-ink-soft hover:bg-ivory-lo hover:text-temple-deep',
                    )
                  }
                >
                  {t(link.key)}
                </NavLink>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
