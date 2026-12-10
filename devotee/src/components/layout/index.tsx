import { NavLink, Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  CalendarDays,
  Flame,
  Globe,
  HandCoins,
  Home,
  Mail,
  Phone,
  Ticket,
  UserRound,
} from 'lucide-react';
import { TEMPLE } from '@shared/index';
import { useLanguage } from '@/hooks';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { cn } from '@/lib/cn';
import { TempleLogo } from '@/components/common';

export { Header } from './Header';

/* -------------------------------------------------------------- MobileNav */

const TABS = [
  { to: '/', key: 'nav.home', Icon: Home, end: true },
  { to: '/darshan', key: 'nav.darshan', Icon: Ticket, end: false },
  { to: '/seva', key: 'nav.seva', Icon: Flame, end: false },
  { to: '/events', key: 'nav.events', Icon: CalendarDays, end: false },
  { to: '/donate', key: 'nav.donate', Icon: HandCoins, end: false },
];

/** Signed-in devotees get their hub in place of the donate tab. */
const HUB_TAB = {
  to: '/account',
  key: 'hub.nav.dashboard',
  Icon: UserRound,
  end: false,
} as const;

/** Bottom tab bar — the primary navigation on phones. */
export function MobileNav() {
  const { t } = useTranslation();
  const signedIn = useDevoteeAuthStore((s) => s.profile !== null);
  const tabs = signedIn ? [...TABS.slice(0, 4), HUB_TAB] : TABS;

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
                      isActive ? 'bg-temple-deep text-temple-gold-300 shadow-card' : 'text-ink-mute',
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="w-full text-center leading-[1.4] [overflow-wrap:anywhere]">
                    {t(key)}
                  </span>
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

const FOOTER_COLUMNS = [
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
      { to: '/account/membership', key: 'hub.nav.membership' },
    ],
  },
  {
    titleKey: 'footer.about',
    links: [
      { to: '/temple', key: 'hub.land.footerAboutTemple' },
      { to: '/gallery', key: 'nav.gallery' },
      { to: '/contact', key: 'nav.contact' },
      { to: '/contact', key: 'hub.land.footerHowToReach' },
      { to: '/notifications', key: 'nav.notifications' },
    ],
  },
  {
    titleKey: 'hub.land.footerVisit',
    links: [
      { to: '/temple', key: 'footer.timings' },
      { to: '/contact', key: 'hub.land.footerDirectionsMap' },
      { to: '/crowd', key: 'hub.land.footerParking' },
      { to: '/temple', key: 'hub.land.footerFacilities' },
      { to: '/temple', key: 'hub.land.footerVisitorGuidelines' },
    ],
  },
];

export function Footer({ className }: { className?: string }) {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { pathname } = useLocation();
  const templeName =
    language === 'ta' ? TEMPLE.nameTA : language === 'hi' ? TEMPLE.nameHI : TEMPLE.name;
  const onLanding = pathname === '/';

  return (
    <footer
      className={cn(
        'relative mt-0 border-t border-[#BF8128]/25 bg-[#052C22] text-[#FFF9EE] pb-[calc(4.5rem+env(safe-area-inset-bottom))] lg:pb-0',
        !onLanding && 'mt-8',
        className,
      )}
    >
      <div className="mx-auto w-full max-w-[78rem] px-5 py-10 sm:py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.45fr)_repeat(4,minmax(0,0.8fr))] lg:gap-7">
          {/* --------------------------------------------- Brand column */}
          <div>
            <Link to="/" className="flex items-center gap-3">
              <TempleLogo
                size="lg"
                rounded="rounded-full"
                className="h-11 w-11 shrink-0 ring-1 ring-[#BF8128]/70"
              />
              <span className="min-w-0">
                <span className="block font-display text-base font-semibold text-[#FFF9EE] [&:lang(ta)]:font-tamil">
                  {templeName}
                </span>
                <span className="mt-0.5 block text-[0.6rem] font-bold uppercase tracking-[0.22em] text-[#F0BE60] [&:lang(ta)]:tracking-normal">
                  {t('landing.city')}
                </span>
              </span>
            </Link>

            <address className="mt-4 not-italic text-xs leading-relaxed text-[#FFF9EE]/75">
              {TEMPLE.address.line1},
              <br />
              {TEMPLE.address.line2} – {TEMPLE.address.pincode}
            </address>

            <ul className="mt-3.5 space-y-1.5 text-xs text-[#FFF9EE]/82">
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#F0BE60]" aria-hidden />
                <a
                  href={`tel:${TEMPLE.phone.replace(/\s/g, '')}`}
                  className="num transition-colors hover:text-[#F0BE60]"
                >
                  {TEMPLE.phone}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#F0BE60]" aria-hidden />
                <a
                  href={`mailto:${TEMPLE.email}`}
                  className="min-w-0 break-words transition-colors hover:text-[#F0BE60]"
                >
                  {TEMPLE.email}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Globe className="h-3.5 w-3.5 shrink-0 text-[#F0BE60]" aria-hidden />
                <Link to="/" className="transition-colors hover:text-[#F0BE60]">
                  {t('hub.land.footerWebsite')}
                </Link>
              </li>
            </ul>
          </div>

          {/* --------------------------------------------- Link columns */}
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.titleKey}>
              <h2 className="mb-3 font-sans text-[0.6875rem] font-bold uppercase tracking-[0.2em] text-[#F0BE60] [&:lang(ta)]:tracking-normal">
                {t(column.titleKey)}
              </h2>
              <ul className="space-y-1.5 text-xs">
                {column.links.map((link) => (
                  <li key={link.to + link.key}>
                    <Link
                      to={link.to}
                      className="text-[#FFF9EE]/80 transition-colors hover:text-[#F0BE60]"
                    >
                      {t(link.key)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* ------------------------------------------------------ Hours + Mantra */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-6 border-t border-[#BF8128]/30 pt-5">
          <dl className="flex flex-wrap gap-x-8 gap-y-3 text-xs">
            <div>
              <dt className="font-semibold text-[#FFF9EE]/65">{t('hub.land.morning')}</dt>
              <dd className="mt-0.5 num font-semibold text-[#FFF9EE]/92">
                {TEMPLE.timings.morning.open} – {TEMPLE.timings.morning.close}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#FFF9EE]/65">{t('hub.land.evening')}</dt>
              <dd className="mt-0.5 num font-semibold text-[#FFF9EE]/92">
                {TEMPLE.timings.evening.open} – {TEMPLE.timings.evening.close}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#FFF9EE]/65">{t('hub.land.lamp')}</dt>
              <dd className="mt-0.5 num font-semibold text-[#FFF9EE]/92">
                {TEMPLE.timings.deeparadhanai}
              </dd>
            </div>
          </dl>

          <p className="font-display text-lg italic text-[#F0BE60]">
            || {t('footer.om')} ||
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 border-t border-[#FFF9EE]/15 pt-4 text-center text-xs text-[#FFF9EE]/60 sm:justify-between">
          <p>
            © {new Date().getFullYear()} {t('footer.rights')}
          </p>
          <p>
            Powered by <strong className="font-semibold text-[#F0BE60]">GWCDATA.AI</strong>
          </p>
        </div>
      </div>
    </footer>
  );
}
