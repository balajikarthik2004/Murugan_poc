import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CalendarDays,
  Clock,
  Flame,
  RefreshCw,
  UsersRound,
} from 'lucide-react';
import { POOJA_BOOKING_OPTIONS, TEMPLE } from '@shared/index';
import { getUpcomingEvents } from '@/lib/services';
import { useDateFormat, useLanguage, useLiveCrowd, useLocalisedField } from '@/hooks';
import { GopuramIcon, VelIcon } from '@/components/common';
import { TEMPLE_ASSETS, TempleHero, TempleRule } from '@/components/temple/TempleHero';
import { sevaImageFor } from '@/components/temple/sevaImages';
import { dateLocale } from '@/i18n';
import './HomePage.css';

const templeClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function scheduleTime(value: string) {
  const [clock, period] = value.split(' ');
  const [hours, minutes] = clock.split(':').map(Number);
  const hour = period ? (hours % 12) + (period === 'PM' ? 12 : 0) : hours;
  return new Date(Date.UTC(2000, 0, 1, hour, minutes));
}

const dailyRituals = ([
  { id: 'abhishekam', title: 'home.abhishekamAt', description: 'landing.abhishekamDescription' },
  { id: 'deeparadhanai', title: 'home.deeparadhanaiAt', description: 'landing.deeparadhanaiDescription' },
] as const).map((ritual) => {
  const date = scheduleTime(TEMPLE.timings[ritual.id]);
  return { ...ritual, date, clock: date.toISOString().slice(11, 16) };
});

const poojasByArrangement = POOJA_BOOKING_OPTIONS.filter(({ id }) => id === 'archana' || id === 'kavadi');

const ritualStatusLabels = {
  completed: 'landing.poojaCompleted',
  next: 'landing.poojaNext',
  upcoming: 'landing.poojaUpcoming',
} as const;

function NamasteIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 3.5c-.8 1.6-2.4 4.7-3.4 7.5-.7 2-.5 3.6.5 4.8L12 18.5l2.9-2.7c1-1.2 1.2-2.8.5-4.8-1-2.8-2.6-5.9-3.4-7.5Z" />
      <path d="M12 4v14.5" />
      <path d="M7.5 13.5 5 17.5c-.5.8-.2 1.8.6 2.2l1.9.9c.7.3 1.5 0 1.9-.6l2.6-3.5" />
      <path d="M16.5 13.5 19 17.5c.5.8.2 1.8-.6 2.2l-1.9.9c-.7.3-1.5 0-1.9-.6L12 16.5" />
    </svg>
  );
}

function AnnadanamBowlIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M4 12h16a8 8 0 0 1-16 0Z" />
      <path d="M8.5 19.5h7" />
      <path d="M12 12V7" />
      <path d="M12 9.5c-2.2 0-3.5-1.4-3.5-3.5 2.1 0 3.5 1.3 3.5 3.5Z" />
      <path d="M12 8.5c2.2 0 3.5-1.4 3.5-3.5-2.1 0-3.5 1.3-3.5 3.5Z" />
    </svg>
  );
}

function LotusOrnament({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 26" fill="currentColor" className={className} aria-hidden="true">
      <path d="M24 2c-2.8 5.2-3.8 11 0 17.5C27.8 13 26.8 7.2 24 2Z" />
      <path d="M24 19.5c-5.4-2-9.2-5.6-11.6-10.5 4.2 1.1 8 4.4 11.6 10.5Z" opacity="0.9" />
      <path d="M24 19.5c5.4-2 9.2-5.6 11.6-10.5-4.2 1.1-8 4.4-11.6 10.5Z" opacity="0.9" />
      <path d="M24 19.5c-7.6-.6-12.6-2.8-15.8-6.4 5 .3 9.8 2.2 15.8 6.4Z" opacity="0.7" />
      <path d="M24 19.5c7.6-.6 12.6-2.8 15.8-6.4-5 .3-9.8 2.2-15.8 6.4Z" opacity="0.7" />
      <path d="M24 21.2 26.2 23.4 24 25.6 21.8 23.4 Z" />
    </svg>
  );
}

function CardFiligreeCorner({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M8 10v34c0 6.6 5.4 12 12 12h34"
        stroke="#D99628"
        strokeWidth="1.35"
        strokeLinecap="round"
        opacity="0.72"
      />
      <path
        d="M14 48c0-9 5.5-14 11-14 3.2 0 5.2 2.1 5.2 4.6 0 2.6-2.2 4.2-4.6 3.7"
        stroke="#D99628"
        strokeWidth="1.25"
        strokeLinecap="round"
        opacity="0.82"
      />
      <path
        d="M16 50c9 0 14-5.5 14-11 0-3.2-2.1-5.2-4.6-5.2"
        stroke="#D99628"
        strokeWidth="1.25"
        strokeLinecap="round"
        opacity="0.82"
      />
      <path
        d="M12 36c2.5-4 6.2-6 9.5-5.5-1 3.2-3.5 6-7.5 7.2M28 52c4-2.5 6-6.2 5.5-9.5-3.2 1-6 3.5-7.2 7.5"
        stroke="#D99628"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.75"
      />
      <circle cx="15" cy="49" r="1.6" fill="#D99628" opacity="0.85" />
    </svg>
  );
}

const WAYS = [
  {
    to: '/darshan',
    titleKey: 'hub.land.darshanCard',
    bodyKey: 'hub.land.darshanCardBody',
    ctaKey: 'hub.land.darshanCta',
    image: 'darshan-gopuram.jpg',
    imagePos: 'object-center',
    Icon: GopuramIcon,
  },
  {
    to: '/seva',
    titleKey: 'hub.land.poojaCard',
    bodyKey: 'hub.land.poojaCardBody',
    ctaKey: 'hub.land.poojaCta',
    image: 'shrine-murugan-illustration.png',
    imagePos: 'object-top',
    Icon: NamasteIcon,
  },
  {
    to: '/annadanam',
    titleKey: 'hub.land.giveCard',
    bodyKey: 'hub.land.giveCardBody',
    ctaKey: 'hub.land.giveCta',
    image: 'festival-card-lamp.png',
    imagePos: 'object-center',
    Icon: AnnadanamBowlIcon,
  },
] as const;

/** Is the hill open at this minute? Reads the two published windows. */
function openState(now: Date) {
  const minutes = now.getHours() * 60 + now.getMinutes();
  const toMin = (hhmm: string) => {
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
  };
  const { morning, evening } = TEMPLE.timings;
  if (minutes >= toMin(morning.open) && minutes < toMin(morning.close)) {
    return { open: true, until: morning.close };
  }
  if (minutes >= toMin(evening.open) && minutes < toMin(evening.close)) {
    return { open: true, until: evening.close };
  }
  const next = minutes < toMin(morning.open) ? morning.open : evening.open;
  return { open: false, until: next };
}

function formatClockHHMM(date: Date) {
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

/* ----------------------------------------------------------- Today band */

function TodayBand() {
  const { t } = useTranslation();
  const { snapshot } = useLiveCrowd();
  const [updatedAt, setUpdatedAt] = useState(() => new Date());
  const state = openState(updatedAt);

  return (
    <aside
      className="relative rounded-2xl border border-[#D99628]/55 bg-[#151D14]/78 px-5 py-3.5 text-[#FFF9EE] shadow-[0_18px_42px_-12px_rgba(4,20,14,0.75)] backdrop-blur-md"
      aria-label={t('hub.land.todayLabel')}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-center lg:gap-6">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#D99628]/35 bg-[#D99628]/12 text-[#F0BE60]" aria-hidden="true">
            <Clock className="h-4 w-4" />
          </span>
          <span>
            <span className="block text-[0.72rem] font-medium text-[#FFF9EE]/75">{t('hub.land.todayLabel')}</span>
            <strong className="text-[0.95rem] font-semibold text-[#FFF9EE]">
              {state.open
                ? t('hub.land.closesAt', { time: state.until })
                : t('hub.land.opensAt', { time: state.until })}
            </strong>
          </span>
        </div>

        <a href="#pooja-schedule" className="group flex items-center gap-3 rounded-lg lg:border-l lg:border-[#D99628]/25 lg:pl-6">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#D99628]/35 bg-[#D99628]/12 text-[#F0BE60]" aria-hidden="true">
            <Flame className="h-4 w-4" />
          </span>
          <span>
            <span className="block text-[0.72rem] font-medium text-[#FFF9EE]/75">{t('hub.land.nextLamp')}</span>
            <strong className="num text-[0.95rem] font-semibold text-[#FFF9EE] group-hover:underline">{TEMPLE.timings.deeparadhanai}</strong>
          </span>
        </a>

        <Link className="group flex items-center gap-3 rounded-lg transition-colors hover:text-[#F0BE60] lg:border-l lg:border-[#D99628]/25 lg:pl-6" to="/crowd">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#D99628]/35 bg-[#D99628]/12 text-[#F0BE60]" aria-hidden="true">
            <UsersRound className="h-4 w-4" />
          </span>
          <span>
            <span className="block text-[0.72rem] font-medium text-[#FFF9EE]/75">{t('hub.land.crowdNow')}</span>
            <strong className="text-[0.95rem] font-semibold text-[#6EE7A8] group-hover:underline">{t(`density.${snapshot.overallDensity}`)}</strong>
          </span>
        </Link>

        <div className="flex items-center justify-between gap-3 border-t border-[#D99628]/20 pt-2.5 lg:border-t-0 lg:border-l lg:border-[#D99628]/25 lg:pl-6 lg:pt-0">
          <div>
            <span className="block text-[0.72rem] font-medium text-[#FFF9EE]/75">{t('hub.land.lastUpdated')}</span>
            <span className="num text-[0.88rem] font-semibold text-[#FFF9EE]">
              {t('hub.land.updatedToday', { time: formatClockHHMM(updatedAt) })}
            </span>
          </div>
          <button
            type="button"
            className="grid h-8 w-8 place-items-center rounded-full border border-[#D99628]/40 bg-[#D99628]/15 text-[#F0BE60] transition-colors hover:bg-[#D99628]/30"
            aria-label={t('hub.land.refreshStatus')}
            onClick={() => setUpdatedAt(new Date())}
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Bottom lotus accent */}
      <svg
        viewBox="0 0 36 18"
        className="pointer-events-none absolute -bottom-2.5 left-1/2 h-4 w-8 -translate-x-1/2 text-[#F0BE60] drop-shadow-[0_2px_6px_rgba(240,190,96,0.6)]"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M18 1C15.5 5 14.5 9.5 18 15C21.5 9.5 20.5 5 18 1Z" />
        <path d="M18 15C13 13 9.5 9.5 7 5.5C11 6.5 14.5 9.5 18 15Z" opacity="0.85" />
        <path d="M18 15C23 13 26.5 9.5 29 5.5C25 6.5 21.5 9.5 18 15Z" opacity="0.85" />
      </svg>
    </aside>
  );
}

/* --------------------------------------------------- Pooja schedule */

function PoojaSchedule() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const localised = useLocalisedField();
  const [now, setNow] = useState(() => new Date());
  const { morning, evening } = TEMPLE.timings;
  const currentTime = templeClock.format(now);
  const nextRitual = dailyRituals.find((ritual) => ritual.clock >= currentTime);
  const today = new Intl.DateTimeFormat(dateLocale, {
    dateStyle: 'medium',
    timeZone: 'Asia/Kolkata',
  }).format(now);
  const timeFormat = new Intl.DateTimeFormat(dateLocale, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'UTC',
  });

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  function darshanTime(value: string) {
    return <time dateTime={value}>{timeFormat.format(scheduleTime(value))}</time>;
  }

  return (
    <section id="pooja-schedule" className="pooja-schedule" aria-labelledby="pooja-schedule-title">
      <div className="pooja-schedule-card">
        <header className="pooja-schedule-heading">
          <h2 id="pooja-schedule-title" className="display-lg">{t('landing.poojaSchedule')}</h2>
          <p>{t('landing.poojaScheduleIntro')}</p>
        </header>

        <div className="pooja-timeline">
          <p className="pooja-timeline-date">
            <CalendarDays aria-hidden="true" />
            {t('landing.poojaScheduleToday', { date: today })}
          </p>
          <ol className="pooja-timeline-list">
            {dailyRituals.map((ritual) => {
              const status = ritual.clock < currentTime ? 'completed' : ritual === nextRitual ? 'next' : 'upcoming';
              return (
                <li key={ritual.id} className={`pooja-timeline-entry pooja-timeline-${status}`}>
                  <time className="num" dateTime={ritual.clock}>{timeFormat.format(ritual.date)}</time>
                  <div className="pooja-ritual-card">
                    <img src={`/images/pooja/${ritual.id}.webp`} alt="" loading="lazy" decoding="async" />
                    <div className="pooja-ritual-copy">
                      <h3>{t(ritual.title)}</h3>
                      {language !== 'ta' && <p className="pooja-ritual-tamil" lang="ta">{t(ritual.title, { lng: 'ta' })}</p>}
                      <p>{t(ritual.description)}</p>
                      <span className="pooja-ritual-status">{t(ritualStatusLabels[status])}</span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="pooja-schedule-visit">
          {poojasByArrangement.length > 0 && (
            <div className="pooja-arrangements">
              <h3>{t('landing.poojaByArrangement')}</h3>
              <p>{t('landing.poojaByArrangementNote')}</p>
              <ul>
                {poojasByArrangement.map((pooja) => (
                  <li key={pooja.id}>
                    <img src={sevaImageFor(pooja.id)} alt="" loading="lazy" decoding="async" />
                    <div>
                      <strong>{localised(pooja, 'name')}</strong>
                      {language !== 'ta' && <span lang="ta">{pooja.nameTA}</span>}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <dl className="pooja-schedule-hours">
            <div>
              <dt>{t('hub.land.morning')}</dt>
              <dd className="num">{darshanTime(morning.open)} – {darshanTime(morning.close)}</dd>
            </div>
            <div>
              <dt>{t('hub.land.evening')}</dt>
              <dd className="num">{darshanTime(evening.open)} – {darshanTime(evening.close)}</dd>
            </div>
          </dl>
          <p>
            {t('landing.poojaScheduleNote')}{' '}
            <Link to="/contact">{t('landing.confirm')}</Link>
          </p>
          <Link to="/seva" className="temple-button temple-button-green">
            {t('hub.land.poojaCta')}
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------- Vel Banner */

function VelBanner() {
  const { t } = useTranslation();
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.section
      className="vel-banner-wrap"
      aria-labelledby="vel-banner-title"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="vel-banner">
        <div className="vel-banner-media" aria-hidden="true">
          <img
            src={`${TEMPLE_ASSETS}vel-banner.png`}
            alt=""
            className="vel-banner-img"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="vel-banner-scrim" aria-hidden="true" />

        <div className="vel-banner-inner">
          <div className="vel-banner-copy">
            <h2 id="vel-banner-title" className="vel-banner-title">
              {t('hub.land.velTitleLine1')}
              <br />
              {t('hub.land.velTitleLine2')}
            </h2>
            <TempleRule />
            <p className="vel-banner-body">{t('hub.land.velBody')}</p>
          </div>
        </div>

        {/* Gold scalloped frame border */}
        <svg
          viewBox="0 0 1200 360"
          preserveAspectRatio="none"
          className="vel-banner-frame"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M 36,2 C 26,2 20,8 20,16 C 10,16 2,24 2,34 L 2,326 C 2,336 10,344 20,344 C 20,352 26,358 36,358 L 1164,358 C 1174,358 1180,352 1180,344 C 1190,344 1198,336 1198,326 L 1198,34 C 1198,24 1190,16 1180,16 C 1180,8 1174,2 1164,2 Z"
            stroke="#D99628"
            strokeWidth="2"
            opacity="0.85"
          />
          <path
            d="M 40,7 C 32,7 26,12 26,19 C 16,19 8,26 8,35 L 8,325 C 8,334 16,341 26,341 C 26,348 32,353 40,353 L 1160,353 C 1168,353 1174,348 1174,341 C 1184,341 1192,334 1192,325 L 1192,35 C 1192,26 1184,19 1174,19 C 1174,12 1168,7 1160,7 Z"
            stroke="#F0BE60"
            strokeWidth="0.9"
            opacity="0.45"
          />
        </svg>
      </div>
    </motion.section>
  );
}

/* ------------------------------------------------------- Festival feature */

function FestivalsSection() {
  const { t } = useTranslation();
  const localised = useLocalisedField();
  const fmt = useDateFormat();
  const prefersReducedMotion = useReducedMotion();
  const [featured, ...miniList] = getUpcomingEvents().filter((event) => event.type === 'festival').slice(0, 4);

  if (!featured) {
    return (
      <section id="upcoming-festivals" className="festivals-section" aria-labelledby="festival-title">
        <div className="festivals-shell section-head">
          <h2 id="festival-title" className="display-lg">{t('hub.land.festivalTitle')}</h2>
          <p className="mt-3">{t('landing.noUpcomingFestivals')}</p>
          <Link to="/events" className="festival-calendar-link mt-4">
            {t('hub.land.festivalCta')}
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </section>
    );
  }

  const when = featured.date.toLocaleDateString(dateLocale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <motion.section
      id="upcoming-festivals"
      className="festivals-section"
      aria-labelledby="festival-title"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Scalloped m-corner temple-frame clipPath for the festival photo */}
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <defs>
          <clipPath id="festival-photo-clip" clipPathUnits="objectBoundingBox">
            <path d="M 0.06,0.007 C 0.045,0.007 0.035,0.018 0.035,0.039 C 0.018,0.039 0.005,0.054 0.005,0.079 L 0.005,0.921 C 0.005,0.946 0.018,0.961 0.035,0.961 C 0.035,0.982 0.045,0.993 0.06,0.993 L 0.94,0.993 C 0.955,0.993 0.965,0.982 0.965,0.961 C 0.982,0.961 0.995,0.946 0.995,0.921 L 0.995,0.079 C 0.995,0.054 0.982,0.039 0.965,0.039 C 0.965,0.018 0.955,0.007 0.94,0.007 Z" />
          </clipPath>
        </defs>
      </svg>

      <div className="festivals-shell">
        <div className="section-head ways-head">
          <h2 id="festival-title" className="display-lg">
            {t('hub.land.festivalTitle')}
          </h2>
          <div className="ways-lotus-rule" aria-hidden="true">
            <span className="ways-lotus-line" />
            <LotusOrnament className="h-4 w-8 text-[#D99628]" />
            <span className="ways-lotus-line ways-lotus-line-r" />
          </div>
        </div>

        <div className="festivals-grid">
          <div className="festivals-photo-wrap">
            <div className="festivals-photo">
              <img
                src={featured.imageUrl}
                alt=""
                loading="lazy"
                decoding="async"
              />
            </div>
            <svg
              viewBox="0 0 400 280"
              preserveAspectRatio="none"
              className="festivals-photo-border"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M 24,2 C 18,2 14,5 14,11 C 7,11 2,15 2,22 L 2,258 C 2,265 7,269 14,269 C 14,275 18,278 24,278 L 376,278 C 382,278 386,275 386,269 C 393,269 398,265 398,258 L 398,22 C 398,15 393,11 386,11 C 386,5 382,2 376,2 Z"
                stroke="#D99628"
                strokeWidth="2"
              />
              <path
                d="M 27,7 C 22,7 19,10 19,15 C 12,15 7,19 7,25 L 7,255 C 7,261 12,265 19,265 C 19,270 22,273 27,273 L 373,273 C 378,273 381,270 381,265 C 388,265 393,261 393,255 L 393,25 C 393,19 388,15 381,15 C 381,10 378,7 373,7 Z"
                stroke="#D99628"
                strokeWidth="0.9"
                opacity="0.5"
              />
            </svg>
          </div>

          <div className="festivals-panel">
            <article className="festival-featured-card">
              <svg
                viewBox="0 0 420 180"
                preserveAspectRatio="none"
                className="festival-featured-frame"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="festCardBg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FFFDF9" />
                    <stop offset="100%" stopColor="#FAF1E2" />
                  </linearGradient>
                </defs>
                <path
                  d="M 24,2 C 18,2 14,5 14,11 C 7,11 2,15 2,22 L 2,158 C 2,165 7,169 14,169 C 14,175 18,178 24,178 L 396,178 C 402,178 406,175 406,169 C 413,169 418,165 418,158 L 418,22 C 418,15 413,11 406,11 C 406,5 402,2 396,2 Z"
                  fill="url(#festCardBg)"
                  stroke="#E2B76B"
                  strokeWidth="1.8"
                />
                <path
                  d="M 27,6 C 22,6 19,9 19,14 C 12,14 7,18 7,24 L 7,156 C 7,162 12,166 19,166 C 19,171 22,174 27,174 L 393,174 C 398,174 401,171 401,166 C 408,166 413,162 413,156 L 413,24 C 413,18 408,14 401,14 C 401,9 398,6 393,6 Z"
                  stroke="#D99628"
                  strokeWidth="0.9"
                  opacity="0.42"
                />
              </svg>
              <div className="festival-featured-head">
                <div className="festival-featured-meta">
                  <span className="festival-featured-icon" aria-hidden="true">
                    <CalendarDays />
                  </span>
                  <div>
                    <h3>{localised(featured, 'name')}</h3>
                    <p className="festival-featured-date">{when}</p>
                  </div>
                </div>
                <Link to="/events" className="festival-details-btn">
                  {t('hub.land.festivalDetails')}
                  <ArrowRight aria-hidden="true" />
                </Link>
              </div>
              <p className="festival-featured-desc">{localised(featured, 'description')}</p>
            </article>

            <div className="festival-mini-grid">
              {miniList.map((evt) => (
                <Link key={evt.id} to="/events" className="festival-mini-card">
                  <CalendarDays className="festival-mini-icon" aria-hidden="true" />
                  <strong className="festival-mini-name">{localised(evt, 'name')}</strong>
                  <span className="festival-mini-date">{fmt.dayMonth(evt.date)}</span>
                </Link>
              ))}
            </div>

            <div className="festival-calendar-link-wrap">
              <Link to="/events" className="festival-calendar-link">
                {t('hub.land.festivalCta')}
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}

/* -------------------------------------------------------------- The page */

export default function HomePage() {
  const { t } = useTranslation();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const id = window.location.hash.slice(1);
    document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
  }, []);

  return (
    <div className="landing">
      <TempleHero bottomSlot={<TodayBand />} />

      {/* Continuous scenic hilltop backdrop uniting all below-hero sections */}
      <div className="landing-scenic-body">
        {/* Soft misty hill silhouettes & warm golden horizon layers */}
        <div className="landing-scenic-bg" aria-hidden="true">
          <svg
            viewBox="0 0 1440 420"
            preserveAspectRatio="none"
            className="scenic-hills-top"
            fill="none"
          >
            <path
              d="M0 180 C220 110, 420 210, 720 155 C1020 100, 1240 190, 1440 130 L1440 420 L0 420 Z"
              fill="rgba(214, 191, 152, 0.22)"
            />
            <path
              d="M0 240 C280 180, 520 270, 840 210 C1120 155, 1300 230, 1440 195 L1440 420 L0 420 Z"
              fill="rgba(182, 162, 126, 0.18)"
            />
          </svg>

          {/* Subtle hanging brass lamps on left & right shoulders */}
          <svg viewBox="0 0 60 130" className="scenic-lamp scenic-lamp-l" fill="none">
            <line x1="30" y1="0" x2="30" y2="82" stroke="#BF8128" strokeWidth="1.5" strokeDasharray="3 2" opacity="0.65" />
            <path d="M18 86h24l-4 10H22l-4-10Z" fill="#D99628" opacity="0.7" />
            <path d="M24 96h12l-3 8h-6l-3-8Z" fill="#BF8128" opacity="0.7" />
            <path d="M30 73c2.8 4 3.5 7.5 0 11-3.5-3.5-2.8-7 0-11Z" fill="#F6C85F" opacity="0.85" />
          </svg>
          <svg viewBox="0 0 60 130" className="scenic-lamp scenic-lamp-r" fill="none">
            <line x1="30" y1="0" x2="30" y2="82" stroke="#BF8128" strokeWidth="1.5" strokeDasharray="3 2" opacity="0.65" />
            <path d="M18 86h24l-4 10H22l-4-10Z" fill="#D99628" opacity="0.7" />
            <path d="M24 96h12l-3 8h-6l-3-8Z" fill="#BF8128" opacity="0.7" />
            <path d="M30 73c2.8 4 3.5 7.5 0 11-3.5-3.5-2.8-7 0-11Z" fill="#F6C85F" opacity="0.85" />
          </svg>

          {/* Bottom misty hills & distant gopuram silhouette above footer */}
          <svg
            viewBox="0 0 1440 260"
            preserveAspectRatio="none"
            className="scenic-hills-bottom"
            fill="none"
          >
            <path
              d="M0 140 C260 80, 520 175, 860 115 C1140 65, 1310 120, 1440 90 L1440 260 L0 260 Z"
              fill="rgba(164, 154, 122, 0.22)"
            />
            <path
              d="M0 195 C320 145, 640 215, 980 160 C1200 125, 1340 170, 1440 155 L1440 260 L0 260 Z"
              fill="rgba(122, 126, 94, 0.2)"
            />
          </svg>
        </div>

        {/* ------------------------------------------------ Ways to worship */}
        <motion.section
          className="ways relative overflow-hidden"
          aria-labelledby="ways-title"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.16 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Shared SVG clipPaths for the cusped ogee temple arch card & photo */}
          <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
            <defs>
              <clipPath id="temple-arch-clip" clipPathUnits="objectBoundingBox">
                <path d="M 0.04,1 Q 0,1 0,0.92 L 0,0.28 C 0.03,0.18 0.14,0.16 0.18,0.12 C 0.28,0.07 0.42,0.06 0.5,0 C 0.58,0.06 0.72,0.07 0.82,0.12 C 0.86,0.16 0.97,0.18 1,0.28 L 1,0.92 Q 1,1 0.96,1 Z" />
              </clipPath>
            </defs>
          </svg>

          <div className="section-head ways-head">
            <div className="ways-crown-icon" aria-hidden="true">
              <GopuramIcon className="h-5 w-5 text-[#B54B2D]" />
            </div>
            <div className="ways-eyebrow-row">
              <span className="ways-eyebrow-line" aria-hidden="true" />
              <p className="eyebrow-gold">{t('hub.land.offeringsEyebrow')}</p>
              <span className="ways-eyebrow-line ways-eyebrow-line-r" aria-hidden="true" />
            </div>
            <h2 id="ways-title" className="display-lg">
              {t('hub.land.offeringsTitle')}
            </h2>
            <div className="ways-lotus-rule" aria-hidden="true">
              <span className="ways-lotus-line" />
              <LotusOrnament className="h-4 w-8 text-[#D99628]" />
              <span className="ways-lotus-line ways-lotus-line-r" />
            </div>
          </div>

          <div className="ways-grid">
            {WAYS.map(({ to, titleKey, bodyKey, ctaKey, image, imagePos, Icon }, idx) => (
              <motion.article
                key={to}
                className="way-card"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.12, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* Outer arched temple plaque frame */}
                <svg
                  viewBox="0 0 360 490"
                  preserveAspectRatio="none"
                  className="way-card-frame"
                  fill="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id={`wayCardBg-${idx}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FFFDF9" />
                      <stop offset="100%" stopColor="#FAF1E2" />
                    </linearGradient>
                    <linearGradient id={`wayCardGold-${idx}`} x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#E6BE73" />
                      <stop offset="50%" stopColor="#D4952B" />
                      <stop offset="100%" stopColor="#E6BE73" />
                    </linearGradient>
                  </defs>
                  {/* Outer plaque fill + gold border */}
                  <path
                    d="M 24,488 Q 2,488 2,466 L 2,62 Q 2,40 24,38 C 72,36 138,24 180,2 C 222,24 288,36 336,38 Q 358,40 358,62 L 358,466 Q 358,488 336,488 Z"
                    fill={`url(#wayCardBg-${idx})`}
                    stroke={`url(#wayCardGold-${idx})`}
                    strokeWidth="2"
                  />
                  {/* Inner fine hairline */}
                  <path
                    d="M 28,481 Q 9,481 9,462 L 9,66 Q 9,47 28,45 C 74,43 139,31 180,10 C 221,31 286,43 332,45 Q 351,47 351,66 L 351,462 Q 351,481 332,481 Z"
                    stroke="#D99628"
                    strokeWidth="0.9"
                    opacity="0.45"
                  />
                </svg>

                {/* Top cusped-arch photo + gold outline */}
                <div className="way-art-wrap">
                  <div className="way-art">
                    <img
                      src={TEMPLE_ASSETS + image}
                      alt=""
                      className={imagePos}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <svg
                    viewBox="0 0 320 200"
                    preserveAspectRatio="none"
                    className="way-art-border"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M 13,199 Q 1,199 1,183 L 1,56 C 10,36 45,32 58,24 C 90,14 134,12 160,1 C 186,12 230,14 262,24 C 275,32 310,36 319,56 L 319,183 Q 319,199 307,199 Z"
                      stroke="#D99628"
                      strokeWidth="2"
                    />
                  </svg>
                </div>

                <span className="way-badge" aria-hidden="true">
                  <Icon />
                </span>

                <h3 className="way-title">{t(titleKey)}</h3>
                <p className="way-body">{t(bodyKey)}</p>

                <Link to={to} className="way-cta">
                  {t(ctaKey)}
                  <ArrowRight aria-hidden="true" />
                </Link>

                {/* Bottom corner filigree & lotus divider */}
                <div className="way-card-footer" aria-hidden="true">
                  <CardFiligreeCorner className="way-corner" />
                  <div className="way-bottom-lotus">
                    <span className="way-taper-line" />
                    <span className="way-diamond" />
                    <LotusOrnament className="h-4 w-8 text-[#D99628]" />
                    <span className="way-diamond" />
                    <span className="way-taper-line way-taper-line-r" />
                  </div>
                  <CardFiligreeCorner className="way-corner -scale-x-100" />
                </div>
              </motion.article>
            ))}
          </div>
        </motion.section>

        {/* -------------------------------------------------- Our hill, our temple */}
        <motion.section
          className="about-section"
          id="about"
          aria-labelledby="about-title"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.16 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Faint decorative hill sketch watermark on the bottom right */}
          <svg
            viewBox="0 0 360 120"
            className="about-hill-watermark"
            aria-hidden="true"
            fill="none"
          >
            <path
              d="M10 112 C68 88, 102 64, 152 60 C192 56, 224 22, 266 26 C302 30, 326 76, 355 112"
              stroke="#C7B28E"
              strokeWidth="1.5"
            />
            <path
              d="M72 112 C112 94, 146 84, 186 86 C224 88, 256 64, 294 74 C318 80, 336 96, 350 112"
              stroke="#D6C5A7"
              strokeWidth="1.2"
            />
          </svg>

          <div className="about-shell">
            <div className="section-head ways-head">
              <div className="ways-eyebrow-row">
                <span className="ways-eyebrow-line" aria-hidden="true" />
                <p className="eyebrow-gold">{t('hub.land.aboutEyebrow')}</p>
                <span className="ways-eyebrow-line ways-eyebrow-line-r" aria-hidden="true" />
              </div>
              <h2 id="about-title" className="display-lg">
                {t('hub.land.aboutTitle')}
              </h2>
              <div className="ways-lotus-rule" aria-hidden="true">
                <span className="ways-lotus-line" />
                <LotusOrnament className="h-4 w-8 text-[#D99628]" />
                <span className="ways-lotus-line ways-lotus-line-r" />
              </div>
            </div>

            <div className="about-grid">
              <div className="about-photo-wrap">
                <div className="about-photo">
                  <img
                    src={`${TEMPLE_ASSETS}about-temple-aerial.jpg`}
                    alt={t('landing.aboutAlt')}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </div>

              <div className="about-copy">
                <div className="about-summary-card">
                  <p>{t('hub.land.aboutBody')}</p>
                </div>

                <div className="about-highlights">
                  <div className="about-highlight-card">
                    <GopuramIcon className="about-highlight-icon" />
                    <p>{t('hub.land.hillHighlight1')}</p>
                  </div>
                  <div className="about-highlight-card">
                    <VelIcon className="about-highlight-icon" />
                    <p>{t('hub.land.hillHighlight2')}</p>
                  </div>
                  <div className="about-highlight-card">
                    <UsersRound className="about-highlight-icon" />
                    <p>{t('hub.land.hillHighlight3')}</p>
                  </div>
                </div>

                <Link to="/temple" className="about-link">
                  {t('hub.land.aboutCta')}
                  <ArrowRight aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </motion.section>

        <VelBanner />
        <PoojaSchedule />
        <FestivalsSection />
      </div>
    </div>
  );
}
