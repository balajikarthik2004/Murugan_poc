import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  CalendarDays,
  Clock,
  Flame,
  HandHeart,
  RefreshCw,
  UsersRound,
} from 'lucide-react';
import { EVENTS_BY_DATE, TEMPLE } from '@shared/index';
import { getUpcomingEvents } from '@/lib/services';
import { useDateFormat, useLiveCrowd, useLocalisedField } from '@/hooks';
import { GopuramIcon, VelIcon } from '@/components/common';
import { TEMPLE_ASSETS, TempleHero, TempleRule } from '@/components/temple/TempleHero';
import { dateLocale } from '@/i18n';
import './HomePage.css';

const WAYS = [
  {
    to: '/darshan',
    titleKey: 'hub.land.darshanCard',
    bodyKey: 'hub.land.darshanCardBody',
    ctaKey: 'hub.land.darshanCta',
    image: 'darshan-gopuram.jpg',
    imagePos: 'object-center',
    Icon: GopuramIcon,
    badgeClass: 'way-badge-gold',
  },
  {
    to: '/seva',
    titleKey: 'hub.land.poojaCard',
    bodyKey: 'hub.land.poojaCardBody',
    ctaKey: 'hub.land.poojaCta',
    image: 'shrine-murugan-illustration.png',
    imagePos: 'object-top',
    Icon: Flame,
    badgeClass: 'way-badge-ember',
  },
  {
    to: '/annadanam',
    titleKey: 'hub.land.giveCard',
    bodyKey: 'hub.land.giveCardBody',
    ctaKey: 'hub.land.giveCta',
    image: 'festival-card-lamp.png',
    imagePos: 'object-center',
    Icon: HandHeart,
    badgeClass: 'way-badge-green',
  },
] as const;

const FEATURED_MINI_FESTIVAL_IDS = [
  'evt-karthikai-deepam-2026',
  'evt-thaipusam-2027',
  'evt-panguni-uthiram-2027',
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
    <aside className="band" aria-label={t('hub.land.todayLabel')}>
      <div className="band-inner">
        <div className="band-item">
          <span className="band-icon" aria-hidden="true">
            <Clock />
          </span>
          <span>
            <span className="band-label">{t('hub.land.todayLabel')}</span>
            <strong>
              {state.open
                ? t('hub.land.closesAt', { time: state.until })
                : t('hub.land.opensAt', { time: state.until })}
            </strong>
          </span>
        </div>

        <div className="band-item">
          <span className="band-icon" aria-hidden="true">
            <Flame />
          </span>
          <span>
            <span className="band-label">{t('hub.land.nextLamp')}</span>
            <strong className="num">{TEMPLE.timings.deeparadhanai}</strong>
          </span>
        </div>

        <Link className="band-item band-item-link" to="/crowd">
          <span className="band-icon" aria-hidden="true">
            <UsersRound />
          </span>
          <span>
            <span className="band-label">{t('hub.land.crowdNow')}</span>
            <strong>{t(`density.${snapshot.overallDensity}`)}</strong>
          </span>
        </Link>

        <div className="band-meta">
          <div>
            <span className="band-meta-label">{t('hub.land.lastUpdated')}</span>
            <span className="band-meta-time num">
              {t('hub.land.updatedToday', { time: formatClockHHMM(updatedAt) })}
            </span>
          </div>
          <button
            type="button"
            className="band-refresh"
            aria-label={t('hub.land.refreshStatus')}
            onClick={() => setUpdatedAt(new Date())}
          >
            <RefreshCw aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}

/* ------------------------------------------------------- Vel Banner */

function VelBanner() {
  const { t } = useTranslation();

  return (
    <section className="vel-banner" aria-labelledby="vel-banner-title">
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
    </section>
  );
}

/* ------------------------------------------------------- Festival feature */

function FestivalsSection() {
  const { t } = useTranslation();
  const localised = useLocalisedField();
  const fmt = useDateFormat();
  const upcoming = getUpcomingEvents(4);
  const featured = upcoming[0] ?? EVENTS_BY_DATE[0];

  const miniFestivals = FEATURED_MINI_FESTIVAL_IDS.map((id) =>
    EVENTS_BY_DATE.find((e) => e.id === id),
  ).filter((e): e is NonNullable<typeof e> => Boolean(e));

  const miniList =
    miniFestivals.length === 3 ? miniFestivals : upcoming.slice(1, 4);

  if (!featured) return null;

  const when = featured.date.toLocaleDateString(dateLocale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <section className="festivals-section" aria-labelledby="festival-title">
      <div className="festivals-shell">
        <div className="section-head">
          <p className="eyebrow-gold">{t('hub.land.festivalEyebrow')}</p>
          <h2 id="festival-title" className="display-lg">
            {t('hub.land.festivalTitle')}
          </h2>
        </div>

        <div className="festivals-grid">
          <div className="festivals-photo">
            <img
              src="/images/events/thaipusam.jpg"
              alt={localised(featured, 'name')}
              loading="lazy"
              decoding="async"
            />
          </div>

          <div className="festivals-panel">
            <article className="festival-featured-card">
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
    </section>
  );
}

/* -------------------------------------------------------------- The page */

export default function HomePage() {
  const { t } = useTranslation();

  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id === 'about') {
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
    }
  }, []);

  return (
    <div className="landing">
      <TempleHero />
      <TodayBand />

      {/* ------------------------------------------------ Ways to worship */}
      <section className="ways" aria-labelledby="ways-title">
        <div className="section-head">
          <p className="eyebrow-gold">{t('hub.land.offeringsEyebrow')}</p>
          <h2 id="ways-title" className="display-lg">
            {t('hub.land.offeringsTitle')}
          </h2>
        </div>

        <div className="ways-grid">
          {WAYS.map(({ to, titleKey, bodyKey, ctaKey, image, imagePos, Icon, badgeClass }) => (
            <article key={to} className="way-card">
              <div className="way-art">
                <img
                  src={TEMPLE_ASSETS + image}
                  alt=""
                  className={imagePos}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <span className={`way-badge ${badgeClass}`} aria-hidden="true">
                <Icon />
              </span>
              <h3 className="way-title">{t(titleKey)}</h3>
              <p className="way-body">{t(bodyKey)}</p>
              <Link to={to} className="way-cta">
                {t(ctaKey)}
                <ArrowRight aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <VelBanner />

      <FestivalsSection />

      {/* -------------------------------------------------- Our hill, our temple */}
      <section className="about-section" id="about" aria-labelledby="about-title">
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
          <div className="section-head">
            <p className="eyebrow-gold">{t('hub.land.aboutEyebrow')}</p>
            <h2 id="about-title" className="display-lg">
              {t('hub.land.aboutTitle')}
            </h2>
          </div>

          <div className="about-grid">
            <div className="about-photo">
              <img
                src={`${TEMPLE_ASSETS}about-temple-aerial.jpg`}
                alt={t('landing.aboutAlt')}
                loading="lazy"
                decoding="async"
              />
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
      </section>
    </div>
  );
}
