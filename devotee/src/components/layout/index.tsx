import { NavLink, Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  CalendarDays,
  Home,
  MapPin,
  Mail,
  Phone,
  Ticket,
  Users,
  HeartHandshake,
  Info,
  UserRound,
} from 'lucide-react';
import { TEMPLE } from '@shared/index';
import { useLanguage } from '@/hooks';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { cn } from '@/lib/cn';
import { TempleLogo } from '@/components/common';
import { TempleRule } from '@/components/temple/TempleHero';

export { Header } from './Header';

/* -------------------------------------------------------------- MobileNav */

const TABS = [
  { to: '/', key: 'nav.home', Icon: Home, end: true },
  { to: '/darshan', key: 'nav.darshan', Icon: Ticket, end: false },
  { to: '/crowd', key: 'nav.crowd', Icon: Users, end: false },
  { to: '/events', key: 'nav.events', Icon: CalendarDays, end: false },
  { to: '/donate', key: 'nav.donate', Icon: HeartHandshake, end: false },
];

/** Signed-in devotees get their account in place of the donate tab. */
const ACCOUNT_TAB = {
  to: '/account',
  key: 'account.navDashboard',
  Icon: UserRound,
  end: false,
} as const;

/** Bottom tab bar — the primary navigation on phones. */
export function MobileNav() {
  const { t } = useTranslation();
  const signedIn = useDevoteeAuthStore((s) => s.profile !== null);
  const tabs = signedIn ? [...TABS.slice(0, 4), ACCOUNT_TAB] : TABS;

  return (
    <nav
      aria-label="Primary mobile"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-line bg-ivory-hi/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_28px_-16px_rgba(11,48,38,0.35)] backdrop-blur-xl lg:hidden"
    >
      <ul className="grid grid-cols-5">
        {tabs.map(({ to, key, Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex min-w-0 flex-col items-center gap-1 px-0.5 py-2 text-[0.625rem] font-semibold transition-all',
                  isActive ? 'text-temple-deep' : 'text-ink-mute',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      'grid h-8 w-8 place-items-center rounded-xl transition-all duration-200',
                      isActive
                        ? 'bg-temple-deep text-temple-gold-300 shadow-card'
                        : 'text-ink-mute',
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="w-full text-center leading-[1.4] [overflow-wrap:anywhere]">{t(key)}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/* ----------------------------------------------------------------- Footer */

const FOOTER_LINKS = [
  { to: '/darshan', key: 'nav.darshan' },
  { to: '/crowd', key: 'nav.crowd' },
  { to: '/events', key: 'nav.events' },
  { to: '/seva', key: 'nav.seva' },
  { to: '/annadanam', key: 'nav.annadanam' },
  { to: '/gallery', key: 'nav.gallery' },
  { to: '/marriage', key: 'marriage.title' },
];

export function Footer() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { pathname } = useLocation();
  const templeName =
    language === 'ta' ? TEMPLE.nameTA : language === 'hi' ? TEMPLE.nameHI : TEMPLE.name;

  if (pathname === '/') {
    return (
      <footer className="temple-landing-footer bg-[#073b2b] px-[4%] py-6 text-ivory lg:py-5">
        <div className="mx-auto max-w-[94rem]">
          <div className="grid gap-6 pb-4 sm:grid-cols-[1.25fr_0.75fr_1.45fr] lg:gap-10">
            <div>
              <Link to="/" className="inline-flex items-center gap-4 font-semibold lg:text-lg">
                <TempleLogo size="lg" rounded="rounded-full" className="h-14 w-14 ring-1 ring-temple-gold/70" />
                <span>{templeName}<br />{t('landing.city')}</span>
              </Link>
              <div className="ml-12 mt-2 w-32 lg:ml-20 lg:w-44"><TempleRule /></div>
            </div>
            <div>
              <h2 className="mb-1 font-sans text-base font-bold text-temple-gold-300">{t('landing.navigate')}</h2>
              <ul className="text-sm leading-snug">
                {[...FOOTER_LINKS.slice(0, 4), { to: '/marriage', key: 'marriage.title' }, { to: '/temple', key: 'landing.aboutNav' }].map(({ to, key }) => (
                  <li key={to}><Link className="inline-block rounded-sm py-1 hover:underline sm:py-0" to={to}>{t(key)}</Link></li>
                ))}
              </ul>
            </div>
            <div className="sm:border-s sm:border-temple-gold/45 sm:ps-[14%]">
              <h2 className="mb-2 font-sans text-base font-bold text-temple-gold-300">{t('nav.contact')}</h2>
              <Link to="/contact" className="inline-flex items-start gap-2 rounded-sm text-sm hover:underline">
                <Info size={19} className="shrink-0 text-temple-gold-300" aria-hidden="true" />{t('landing.contactPending')}
              </Link>
            </div>
          </div>
          <div className="border-t border-temple-gold/50 pt-2 text-center">
            <p className="font-semibold text-temple-gold-300 lg:text-lg">{t('landing.om')}</p>
            <p className="mt-2 text-xs lg:text-sm">© {t('landing.rights')}</p>
            <p className="mt-1 text-xs text-ivory/85">Powered by <strong className="font-semibold text-temple-gold-300">GWCDATA.AI</strong></p>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="relative mt-6 overflow-hidden bg-green-gradient pb-[calc(4.5rem+env(safe-area-inset-bottom))] text-ivory lg:pb-0">
      {/* Kolam lattice, barely visible — the pattern drawn at a threshold. */}
      <div className="kolam-dots pointer-events-none absolute inset-0 opacity-40" aria-hidden />

      <div className="container-wide relative py-4 sm:py-5">
        <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-x-4 gap-y-3 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-x-6">
          <div className="col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2.5 [&>picture]:shrink-0">
              <TempleLogo size="sm" rounded="rounded-full" className="ring-1 ring-temple-gold/40" />
              <span className="min-w-0 break-words font-display text-sm font-semibold text-ivory">{templeName}</span>
            </div>
          </div>

          <div>
            <h2 className="mb-1.5 text-xs font-bold text-temple-gold-300">
              {t('footer.quickLinks')}
            </h2>
            <ul className="flex flex-wrap gap-x-2.5 gap-y-1 text-sm sm:grid sm:grid-cols-2 sm:gap-x-2">
              {FOOTER_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-block break-words text-sm text-ivory/80 transition-colors hover:text-temple-gold-300"
                  >
                    {t(link.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-1.5 text-xs font-bold text-temple-gold-300">
              {t('footer.timings')}
            </h2>
            <dl className="space-y-1 text-xs leading-relaxed text-ivory/80">
              <div>
                <dt className="inline">{t('home.morningDarshan')} </dt>
                <dd className="inline-block">
                  {TEMPLE.timings.morning.open} – {TEMPLE.timings.morning.close}
                </dd>
              </div>
              <div>
                <dt className="inline">{t('home.eveningDarshan')} </dt>
                <dd className="inline-block">
                  {TEMPLE.timings.evening.open} – {TEMPLE.timings.evening.close}
                </dd>
              </div>
              <div>
                <dt className="inline">{t('home.deeparadhanaiAt')} </dt>
                <dd className="inline-block">{TEMPLE.timings.deeparadhanai}</dd>
              </div>
            </dl>
          </div>

          <div className="col-span-2 lg:col-span-1">
            <h2 className="mb-1.5 text-xs font-bold text-temple-gold-300">
              {t('footer.contactUs')}
            </h2>
            <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-ivory/80 lg:flex-col">
              <li className="flex items-start gap-2">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-temple-gold" aria-hidden />
                <a href={`tel:${TEMPLE.phone.replace(/\s/g, '')}`} className="transition-colors hover:text-temple-gold-300">
                  {TEMPLE.phone}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-temple-gold" aria-hidden />
                <Link to="/contact" className="transition-colors hover:text-temple-gold-300">
                  {t('contact.directionsTitle')}
                </Link>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-temple-gold" aria-hidden />
                <a href={`mailto:${TEMPLE.email}`} className="min-w-0 break-words transition-colors hover:text-temple-gold-300">
                  {TEMPLE.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 border-t border-ivory/20 pt-3 text-center text-xs text-ivory/75 sm:justify-between">
          <p>
            © {new Date().getFullYear()} {t('footer.rights')}
          </p>
          <p>Powered by <strong className="font-semibold text-temple-gold-300">GWCDATA.AI</strong></p>
        </div>
      </div>
    </footer>
  );
}
