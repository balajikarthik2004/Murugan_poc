import { EventSeva } from '@/components/temple/EventSeva';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Bell,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Flame,
  HandCoins,
  LayoutGrid,
  ShoppingBag,
  Sparkles,
  Ticket,
  UtensilsCrossed,
} from 'lucide-react';
import {
  DENSITY_COLORS,
  STORE_PRODUCTS,
  TEMPLE,
  activityFor,
  formatINR,
  formatNumber,
  planFor,
  type DevoteeActivity,
} from '@shared/index';
import { getUpcomingEvents } from '@/lib/services';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { useBookingStore } from '@/store/bookingStore';
import { useClock, useCountdown, useLiveCrowd, useLocalisedField } from '@/hooks';
import { Badge, ProgressBar } from '@/components/ui';
import { TempleLogo } from '@/components/common';
import { ActivityRow } from '@/components/account/ActivityRow';
import { CATEGORY_ICON, CATEGORY_TILE, productImageFor } from '@/components/account/storeVisuals';
import { TEMPLE_ASSETS } from '@/components/temple/TempleHero';
import { dateLocale } from '@/i18n';
import { cn } from '@/lib/cn';

const HERO_SLIDES = [
  { image: `${TEMPLE_ASSETS}hero-temple.png`, focus: '65% 25%' },
  { image: `${TEMPLE_ASSETS}about-temple-aerial.jpg`, focus: 'center 45%' },
  { image: `${TEMPLE_ASSETS}visit-complex.jpg`, focus: 'center 40%' },
];

const BENTO_ACTIONS = [
  {
    to: '/account/darshan',
    labelKey: 'hub.nav.darshan',
    Icon: Ticket,
    badgeClass: 'bg-amber-50 text-[#B8731A] ring-1 ring-amber-200/80',
  },
  {
    to: '/account/store',
    labelKey: 'hub.nav.store',
    Icon: ShoppingBag,
    badgeClass: 'bg-emerald-50 text-[#0B2F25] ring-1 ring-emerald-200/80',
  },
  {
    to: '/account/donations',
    labelKey: 'hub.nav.give',
    Icon: HandCoins,
    badgeClass: 'bg-teal-50 text-[#0F766E] ring-1 ring-teal-200/80',
  },
  {
    to: '/account/annadanam',
    labelKey: 'hub.nav.annadanam',
    Icon: UtensilsCrossed,
    badgeClass: 'bg-orange-50 text-[#C2410C] ring-1 ring-orange-200/80',
  },
] as const;

type FeedTab = 'all' | 'zones' | 'account';

function greetingKey(hour: number) {
  if (hour < 12) return 'greetMorning';
  if (hour < 17) return 'greetAfternoon';
  return 'greetEvening';
}

export default function AccountDashboardPage() {
  const { t } = useTranslation();
  const profile = useDevoteeAuthStore((s) => s.profile)!;
  const activeToken = useBookingStore((s) => s.activeToken);
  const localised = useLocalisedField();
  const { snapshot } = useLiveCrowd();
  const now = useClock();

  const [slide, setSlide] = useState(0);
  const [feedTab, setFeedTab] = useState<FeedTab>('all');

  const activity = useMemo(() => activityFor(profile.devoteeId), [profile.devoteeId]);
  const nextEvent = useMemo(() => getUpcomingEvents(1)[0], []);
  const countdown = useCountdown(nextEvent?.date ?? new Date());
  const plan = planFor(profile.membership.tier);

  const picks = useMemo(() => {
    const seen = new Set<string>();
    return STORE_PRODUCTS.filter((p) => {
      if (!p.inStock || seen.has(p.category)) return false;
      seen.add(p.category);
      return true;
    }).slice(0, 3);
  }, []);

  const totals = useMemo(() => {
    const given = activity
      .filter((a) => a.kind === 'donation' || a.kind === 'annadanam' || a.kind === 'seva')
      .reduce((sum, a) => sum + (a.amount ?? 0), 0);
    return {
      given,
      darshans: activity.filter((a) => a.kind === 'darshan').length,
      sevas: activity.filter((a) => a.kind === 'seva').length,
    };
  }, [activity]);

  const firstName = profile.name.split(' ')[0];
  const clockStr = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const densityColor = DENSITY_COLORS[snapshot.overallDensity] ?? '#16834A';

  return (
    <div className="space-y-6">
      {/* -------------------------------------- 1. Hero Crowd Intelligence Banner */}
      <section className="relative overflow-hidden rounded-[19px] border border-[#D99628]/35 bg-[#0B2F25] shadow-[0_18px_42px_-18px_rgba(11,47,37,0.5)]">
        <img
          src={HERO_SLIDES[slide].image}
          alt=""
          className="absolute inset-0 h-full w-full object-cover transition-all duration-500"
          style={{ objectPosition: HERO_SLIDES[slide].focus }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 18% 20%, rgba(240,190,96,0.22), transparent 55%), linear-gradient(95deg, rgba(9,38,30,0.78) 0%, rgba(11,47,37,0.34) 55%, rgba(9,38,30,0.72) 100%)',
          }}
        />

        <div className="relative z-10 grid gap-3.5 p-4 sm:p-5 lg:grid-cols-[1.15fr_0.95fr_1fr] lg:items-center">
          {/* Left floating white glass card */}
          <div className="rounded-2xl border border-[#E8E2D5] bg-white/95 p-4 shadow-md backdrop-blur-md">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FAF6F0] p-1 ring-1 ring-[#E8E2D5]">
                <TempleLogo size="sm" rounded="rounded-lg" className="h-full w-full" />
              </span>
              <div className="min-w-0 flex-1">
                <h1 className="omg-heading truncate text-[15.5px] font-bold text-[#0B2F25]">
                  {localised(TEMPLE, 'name')}
                </h1>
                <p className="text-xs text-[#756E65]">
                  {t(`hub.dash.${greetingKey(now.getHours())}`)}, {firstName} · {t('hub.dash.sub')}
                </p>
              </div>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-600" />
                LIVE {clockStr}
              </span>

              <Link
                to="/account/darshan"
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#D99628] to-[#C48437] px-4 py-1.5 text-xs font-bold text-white shadow-md shadow-[#C48437]/30 transition-all hover:brightness-110"
              >
                {t('hub.land.bookDarshan')}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
          </div>

          {/* Center floating white glass queue card */}
          <div className="rounded-2xl border border-[#E8E2D5] bg-white/95 p-4 text-center shadow-md backdrop-blur-md">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#756E65]">
              {t('darshan.liveQueue')}
            </p>
            <p className="num mt-1 text-3xl font-extrabold text-[#0B2F25]">
              {snapshot.estimatedWaitMin} mins
            </p>
            <span
              className="mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
              style={{ backgroundColor: `${densityColor}18`, color: densityColor }}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: densityColor }} />
              {t(`density.${snapshot.overallDensity}`)} · ~{snapshot.estimatedWaitMin} mins
            </span>
          </div>

          {/* Right stacked 4 glass pill rows */}
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
            {[
              {
                label: t('crowd.totalInside'),
                value: formatNumber(snapshot.totalCount),
                tone: 'bg-white/95 text-[#0B2F25]',
              },
              {
                label: t('hub.dash.offered'),
                value: formatINR(totals.given),
                tone: 'bg-white/95 text-[#0B2F25]',
              },
              {
                label: t('hub.land.nextLamp'),
                value: TEMPLE.timings.deeparadhanai,
                tone: 'bg-[#FFFBEB]/95 text-[#B45309]',
              },
              {
                label: t('hub.dash.darshans'),
                value: `${totals.darshans} · ${localised(plan, 'name')}`,
                tone: 'bg-emerald-50/95 text-emerald-800',
              },
            ].map((row) => (
              <div
                key={row.label}
                className={cn(
                  'flex items-center justify-between gap-3 rounded-xl border border-[#E8E2D5]/90 px-3.5 py-2 text-xs shadow-xs backdrop-blur-md',
                  row.tone,
                )}
              >
                <span className="truncate font-medium opacity-80">{row.label}</span>
                <span className="num shrink-0 font-bold">{row.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Carousel controls */}
        <div className="relative z-10 flex items-center justify-between px-4 pb-3 pt-0.5">
          <div className="flex items-center gap-1.5">
            {HERO_SLIDES.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Slide ${i + 1}`}
                onClick={() => setSlide(i)}
                className={cn(
                  'h-1.5 rounded-full transition-all',
                  slide === i ? 'w-5 bg-[#C48437]' : 'w-1.5 bg-white/60',
                )}
              />
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => setSlide((s) => (s - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
              className="grid h-7 w-7 place-items-center rounded-full bg-white/85 text-[#0B2F25] shadow-xs hover:bg-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => setSlide((s) => (s + 1) % HERO_SLIDES.length)}
              className="grid h-7 w-7 place-items-center rounded-full bg-white/85 text-[#0B2F25] shadow-xs hover:bg-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ----------------------------------------- 2. Devotee Essentials Bento Row */}
      <section aria-labelledby="essentials-title">
        <div className="mb-3 flex items-center gap-2">
          <LayoutGrid className="h-4 w-4 text-[#C48437]" aria-hidden />
          <h2 id="essentials-title" className="omg-heading text-base font-bold text-[#0B2F25]">
            {t('hub.dash.quick')}
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
          {/* Panchangam / Today's Highlight (2 cols on lg) */}
          <Link
            to="/account/calendar"
            className="omg-bento-tile col-span-2 flex items-center justify-between gap-3 p-3.5"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#C48437]">
                  Panchangam
                </span>
                <span className="rounded-full bg-[#FAF6F0] px-2 py-0.5 text-[10px] font-semibold text-[#0B2F25]">
                  Valarpirai
                </span>
              </div>
              <p className="omg-heading mt-1.5 truncate text-sm font-bold text-[#0B2F25]">
                {nextEvent ? localised(nextEvent, 'name') : TEMPLE.name}
              </p>
              <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#756E65]">
                {nextEvent ? localised(nextEvent, 'description') : t('hub.land.lead')}
              </p>
            </div>
            <img
              src={`${TEMPLE_ASSETS}festival-card-lamp.png`}
              alt=""
              className="h-16 w-16 shrink-0 rounded-xl object-cover"
            />
          </Link>

          {/* 4 Square Bento Tiles */}
          {BENTO_ACTIONS.map(({ to, labelKey, Icon, badgeClass }) => (
            <Link
              key={to}
              to={to}
              className="omg-bento-tile flex flex-col items-center justify-center gap-2.5 p-3.5 text-center"
            >
              <span className={cn('grid h-11 w-11 place-items-center rounded-xl', badgeClass)}>
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <span className="text-xs font-bold text-[#0B2F25]">{t(labelKey)}</span>
            </Link>
          ))}

          {/* Live Alert Amber Card */}
          <div className="omg-alert-card col-span-2 flex flex-col justify-between p-3.5 sm:col-span-1 lg:col-span-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#C48437]">
              <Bell className="h-3.5 w-3.5" aria-hidden />
              {t('hub.nav.alerts')}
            </div>
            <p className="mt-1.5 text-[11px] leading-snug text-[#5C492B]">
              <strong className="text-[#0B2F25]">
                {nextEvent ? localised(nextEvent, 'name') : t('hub.land.crowdNow')}
              </strong>{' '}
              ·{' '}
              {nextEvent
                ? countdown.days === 0
                  ? t('hub.land.today')
                  : t('hub.land.daysAway', { count: countdown.days })
                : `${snapshot.estimatedWaitMin}m`}
            </p>
            <Link
              to="/crowd"
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#C48437] hover:text-[#0B2F25]"
            >
              {t('landing.status')}
              <ArrowRight className="h-3 w-3" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      {/* ----------------------------------------- 3. Live Feed & Hub Summary Cards */}
      <section aria-labelledby="feed-title">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
          <h2 id="feed-title" className="omg-heading text-base font-bold text-[#0B2F25]">
            {t('hub.dash.atTemple')} & {t('hub.nav.dashboard')}
          </h2>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: t('hub.store.all') },
                { id: 'zones', label: t('crowd.zonesTitle') },
                { id: 'account', label: t('hub.nav.bookings') },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFeedTab(tab.id)}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                  feedTab === tab.id
                    ? 'bg-[#0B2F25] text-white'
                    : 'border border-[#E8E2D5] bg-white text-[#756E65] hover:text-[#0B2F25]',
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3-Column omg-devi Feed Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          {/* Card 1: Active Darshan Token */}
          {(feedTab === 'all' || feedTab === 'account') && (
            <div className="omg-card-lg flex flex-col justify-between p-4">
              <div className="flex items-start gap-3">
                <img
                  src={`${TEMPLE_ASSETS}darshan-gopuram.jpg`}
                  alt=""
                  className="h-16 w-16 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="omg-heading truncate text-sm font-bold text-[#0B2F25]">
                    {t('hub.dash.activeToken')}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-[#756E65]">
                    {activeToken ? activeToken.tokenNumber : t('hub.dash.noToken')}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                      {activeToken ? t(`darshan.status.${activeToken.status}`) : 'OPEN NOW'}
                    </span>
                    <span className="rounded-full bg-[#FAF6F0] px-2.5 py-0.5 num text-[10px] font-semibold text-[#0B2F25]">
                      {activeToken ? activeToken.slotTime : `~${snapshot.estimatedWaitMin} min`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#E8E2D5] pt-3 text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#756E65]">
                  <Clock className="h-3.5 w-3.5 text-[#C48437]" aria-hidden />
                  {activeToken ? t('hub.dash.viewToken') : t('hub.dash.bookNow')}
                </span>
                <Link
                  to={activeToken ? '/darshan/status' : '/account/darshan'}
                  aria-label={activeToken ? t('hub.dash.viewToken') : t('hub.dash.bookNow')}
                  className="grid h-8 w-8 place-items-center rounded-full bg-[#FAF6F0] text-[#0B2F25] transition-colors hover:bg-[#0B2F25] hover:text-white"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </div>
          )}

          {/* Card 2: Sanctum & Crowd Intelligence */}
          {(feedTab === 'all' || feedTab === 'zones') && (
            <div className="omg-card-lg flex flex-col justify-between p-4">
              <div className="flex items-start gap-3">
                <img
                  src={`${TEMPLE_ASSETS}shrine-murugan-illustration.png`}
                  alt=""
                  className="h-16 w-16 shrink-0 rounded-xl object-cover object-top"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="omg-heading truncate text-sm font-bold text-[#0B2F25]">
                    {localised(TEMPLE, 'name')}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-[#756E65]">
                    {t('landing.location')}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold"
                      style={{ backgroundColor: `${densityColor}18`, color: densityColor }}
                    >
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: densityColor }} />
                      {t(`density.${snapshot.overallDensity}`)}
                    </span>
                    <span className="rounded-full bg-[#FAF6F0] px-2.5 py-0.5 num text-[10px] font-semibold text-[#0B2F25]">
                      {snapshot.estimatedWaitMin} mins
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#E8E2D5] pt-3 text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#756E65]">
                  <Sparkles className="h-3.5 w-3.5 text-[#C48437]" aria-hidden />
                  Optimal: 06:30 – 08:30 AM
                </span>
                <Link
                  to="/crowd"
                  aria-label={t('landing.status')}
                  className="grid h-8 w-8 place-items-center rounded-full bg-[#FAF6F0] text-[#0B2F25] transition-colors hover:bg-[#0B2F25] hover:text-white"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </div>
          )}

          {/* Card 3: Membership & Meal Credits */}
          {(feedTab === 'all' || feedTab === 'account') && (
            <div className="omg-card-lg flex flex-col justify-between p-4">
              <div className="flex items-start gap-3">
                <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-[#0B2F25] text-[#F0BE60]">
                  <CreditCard className="h-7 w-7" aria-hidden />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="omg-heading truncate text-sm font-bold text-[#0B2F25]">
                      {localised(plan, 'name')}
                    </h3>
                    <Badge tone="gold">{t(`account.membershipStatus.${profile.membership.status}`)}</Badge>
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-xs text-[#756E65]">
                    {localised(plan, 'tagline')}
                  </p>
                  {profile.membership.mealCreditsTotal > 0 && (
                    <div className="mt-2">
                      <ProgressBar
                        value={profile.membership.mealCreditsUsed}
                        max={profile.membership.mealCreditsTotal}
                        label={t('account.mealCredits')}
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#E8E2D5] pt-3 text-xs">
                <span className="text-[#756E65]">
                  {profile.membership.mealCreditsUsed}/{profile.membership.mealCreditsTotal}{' '}
                  {t('account.mealCredits')}
                </span>
                <Link
                  to="/account/membership"
                  aria-label={t('account.manageMembership')}
                  className="grid h-8 w-8 place-items-center rounded-full bg-[#FAF6F0] text-[#0B2F25] transition-colors hover:bg-[#0B2F25] hover:text-white"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ----------------------------------------- 4. Activity & Store Split */}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className="omg-card p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="omg-heading text-base font-bold text-[#0B2F25]">
              {t('hub.dash.recent')}
            </h2>
            <Link
              to="/account/bookings"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#C48437] hover:text-[#0B2F25]"
            >
              {t('hub.dash.viewAll')}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
          <ul className="divide-y divide-[#E8E2D5]">
            {activity.slice(0, 6).map((item: DevoteeActivity) => (
              <ActivityRow key={item.id} item={item} />
            ))}
          </ul>
        </section>

        <div className="space-y-5">
          <section className="omg-card p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="omg-heading text-base font-bold text-[#0B2F25]">
                {t('hub.dash.storePick')}
              </h2>
              <Link
                to="/account/store"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#C48437] hover:text-[#0B2F25]"
              >
                {t('hub.dash.shopAll')}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
            <ul className="grid gap-3 sm:grid-cols-3">
              {picks.map((product) => {
                const thumb = productImageFor(product.id);
                return (
                  <li key={product.id}>
                    <Link
                      to="/account/store"
                      className="group flex h-full flex-col rounded-xl border border-[#E8E2D5] bg-[#FAF6F0]/55 p-2.5 transition-all hover:border-[#C48437] hover:bg-white"
                    >
                      <span
                        className={cn(
                          'mb-2.5 grid aspect-[4/3] w-full place-items-center overflow-hidden rounded-lg',
                          CATEGORY_TILE[product.category],
                        )}
                      >
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={localised(product, 'name')}
                            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          (() => {
                            const Icon = CATEGORY_ICON[product.category];
                            return <Icon className="h-5 w-5" strokeWidth={1.4} />;
                          })()
                        )}
                      </span>
                      <span className="line-clamp-2 text-xs font-semibold leading-snug text-[#0B2F25]">
                        {localised(product, 'name')}
                      </span>
                      <span className="mt-1 num text-xs font-bold text-[#C48437]">
                        {formatINR(product.price)}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          {nextEvent && (
            <section className="relative overflow-hidden rounded-[19px] border border-[#D99628]/35 bg-gradient-to-br from-[#0F3F31] via-[#0B2F25] to-[#072019] p-5 text-white shadow-[0_14px_34px_-16px_rgba(11,47,37,0.55)]">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full"
                style={{
                  background: 'radial-gradient(circle, rgba(240,190,96,0.22) 0%, transparent 70%)',
                }}
              />
              <p className="relative z-10 text-[10px] font-bold uppercase tracking-[0.2em] text-[#F0BE60]">
                {t('hub.dash.upNext')}
              </p>
              <h3 className="omg-heading relative z-10 mt-1.5 text-lg font-bold text-white">
                {localised(nextEvent, 'name')}
              </h3>
              <p className="relative z-10 mt-1 flex items-center gap-1.5 num text-xs text-[#F0BE60]">
                <CalendarDays className="h-3.5 w-3.5" aria-hidden />
                {nextEvent.date.toLocaleDateString(dateLocale, {
                  day: 'numeric',
                  month: 'long',
                })}
                {' · '}
                {countdown.days === 0
                  ? t('hub.land.today')
                  : t('hub.land.daysAway', { count: countdown.days })}
              </p>
              <p className="relative z-10 mt-2.5 line-clamp-2 text-xs leading-relaxed text-white/80">
                {localised(nextEvent, 'description')}
              </p>
              <div className="relative z-10 mt-4 flex flex-wrap items-center gap-3">
                <EventSeva event={nextEvent} />
                <Link
                  to="/account/calendar"
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#D99628] to-[#C48437] px-4 py-1.5 text-xs font-bold text-white shadow-md shadow-[#C48437]/25 transition-all hover:brightness-110"
                >
                  {t('hub.land.festivalCta')}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
                <Flame className="h-5 w-5 text-[#F0BE60]/80" aria-hidden />
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
