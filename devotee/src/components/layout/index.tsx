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
import { KolamDivider, TempleLogo } from '@/components/common';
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
                  'flex flex-col items-center gap-1 py-2 text-[0.625rem] font-semibold transition-all',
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
                  {t(key)}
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
                {[...FOOTER_LINKS.slice(0, 4), { to: '/temple', key: 'landing.aboutNav' }].map(({ to, key }) => (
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
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="relative mt-20 overflow-hidden bg-green-gradient pb-24 text-ivory lg:pb-0">
      {/* Kolam lattice, barely visible — the pattern drawn at a threshold. */}
      <div className="kolam-dots pointer-events-none absolute inset-0 opacity-40" aria-hidden />

      <div className="container-wide relative py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <TempleLogo size="md" className="ring-1 ring-temple-gold/40" />
              <span className="font-display text-base font-semibold text-ivory">{templeName}</span>
            </div>
            <p className="text-sm leading-relaxed text-ivory/65">
              {TEMPLE.address.line1}, {TEMPLE.address.line2} — {TEMPLE.address.pincode},{' '}
              {TEMPLE.address.state}
            </p>
            <KolamDivider className="h-4 w-24 text-temple-gold/70" />
          </div>

          <div>
            <h2 className="mb-4 text-2xs font-bold uppercase tracking-[0.16em] text-temple-gold-300">
              {t('footer.quickLinks')}
            </h2>
            <ul className="space-y-2">
              {FOOTER_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-ivory/70 transition-colors hover:text-temple-gold-300"
                  >
                    {t(link.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-4 text-2xs font-bold uppercase tracking-[0.16em] text-temple-gold-300">
              {t('footer.timings')}
            </h2>
            <dl className="space-y-2.5 text-sm text-ivory/75">
              <div>
                <dt className="text-2xs uppercase tracking-wider text-ivory/45">{t('home.morningDarshan')}</dt>
                <dd>
                  {TEMPLE.timings.morning.open} – {TEMPLE.timings.morning.close}
                </dd>
              </div>
              <div>
                <dt className="text-2xs uppercase tracking-wider text-ivory/45">{t('home.eveningDarshan')}</dt>
                <dd>
                  {TEMPLE.timings.evening.open} – {TEMPLE.timings.evening.close}
                </dd>
              </div>
              <div>
                <dt className="text-2xs uppercase tracking-wider text-ivory/45">{t('home.deeparadhanaiAt')}</dt>
                <dd>{TEMPLE.timings.deeparadhanai}</dd>
              </div>
            </dl>
          </div>

          <div>
            <h2 className="mb-4 text-2xs font-bold uppercase tracking-[0.16em] text-temple-gold-300">
              {t('footer.contactUs')}
            </h2>
            <ul className="space-y-3 text-sm text-ivory/75">
              <li className="flex items-start gap-2">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-temple-gold" aria-hidden />
                <a href={`tel:${TEMPLE.phone.replace(/\s/g, '')}`} className="transition-colors hover:text-temple-gold-300">
                  {TEMPLE.phone}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-temple-gold" aria-hidden />
                <a href={`mailto:${TEMPLE.email}`} className="transition-colors hover:text-temple-gold-300">
                  {TEMPLE.email}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-temple-gold" aria-hidden />
                <Link to="/contact" className="transition-colors hover:text-temple-gold-300">
                  {t('contact.directionsTitle')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center gap-3 border-t border-ivory/10 pt-8 text-center">
          <div className="rule-fade w-40" aria-hidden />
          <p className="font-tamil text-base text-temple-gold-300">{t('footer.om')}</p>
          <p className="text-xs text-ivory/55">
            © {new Date().getFullYear()} {t('footer.rights')}
          </p>
          <p className="text-2xs text-ivory/35">{t('footer.builtNote')}</p>
        </div>
      </div>
    </footer>
  );
}
