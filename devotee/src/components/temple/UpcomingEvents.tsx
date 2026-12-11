import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CalendarDays, Flame } from 'lucide-react';
import { useCountdown, useLocalisedField } from '@/hooks';
import { dateLocale } from '@/i18n';
import { getUpcomingEvents } from '@/lib/services';
import { TEMPLE_ASSETS } from './TempleHero';

const devotionalArtwork = [
  { src: `${TEMPLE_ASSETS}shrine-murugan-illustration.png`, label: 'landing.upcomingEvents.murugan' },
  { src: '/images/pooja/abhishekam.webp', label: 'home.abhishekamAt' },
  { src: '/images/pooja/thirukalyanam.webp', label: 'landing.upcomingEvents.thirukalyanam' },
  { src: '/images/pooja/deeparadhanai.webp', label: 'home.deeparadhanaiAt' },
];

export function UpcomingEvents() {
  const { t } = useTranslation();
  const localised = useLocalisedField();
  const [selectedSrc, setSelectedSrc] = useState<string>();
  const events = getUpcomingEvents().filter(({ type }) => type !== 'maintenance');
  const featured = events.find(({ type }) => type === 'festival') ?? events[0];
  const next = events.find(({ id }) => id !== featured?.id);
  const { days, hours, minutes, isPast } = useCountdown(featured?.date ?? new Date(0));
  const number = new Intl.NumberFormat(dateLocale, { minimumIntegerDigits: 2 });
  const artwork = devotionalArtwork.map(({ src, label }) => ({ src, caption: t(label), alt: '' }));

  if (featured?.imageUrl) {
    const isThaipusam = featured.id.startsWith('evt-thaipusam-');
    const subject = featured.imageUrl.split('/').pop()?.replace(/\.[^.]+$/, '');
    artwork.unshift({
      src: isThaipusam ? '/images/pooja/kavadi.webp' : featured.imageUrl,
      caption: localised(featured, 'name'),
      alt: isThaipusam
        ? t('landing.upcomingEvents.kavadiAlt')
        : t(`events.artwork.${subject}`, { defaultValue: '' }),
    });
  }

  const image = artwork.find(({ src }) => src === selectedSrc) ?? artwork[0];

  return (
    <section id="upcoming-festivals" className="upcoming-events" aria-labelledby="festival-title">
      <div className="upcoming-events-panel">
        <header className="upcoming-events-header">
          <h2 id="festival-title">{t('landing.upcomingEvents.title')}</h2>
          <Link to="/events" className="upcoming-events-calendar">
            <CalendarDays aria-hidden="true" />
            {t('landing.upcomingEvents.calendar')}
            <ArrowRight aria-hidden="true" />
          </Link>
        </header>

        {featured ? (
          <article className="upcoming-events-feature">
            <div className="upcoming-events-feature-copy">
              <time
                className="upcoming-events-date"
                dateTime={featured.date.toISOString()}
                aria-label={featured.date.toLocaleDateString(dateLocale, { dateStyle: 'full' })}
              >
                <span>{featured.date.toLocaleDateString(dateLocale, { month: 'short' })}</span>
                <strong className="num">{featured.date.toLocaleDateString(dateLocale, { day: 'numeric' })}</strong>
                <span>{featured.date.toLocaleDateString(dateLocale, { weekday: 'short' })}</span>
              </time>
              <div>
                <p className="upcoming-events-label">
                  {t(featured.type === 'festival' ? 'landing.upcomingEvents.festival' : 'events.upcoming')}
                </p>
                <h3>{localised(featured, 'name')}</h3>
              </div>
            </div>

            {isPast ? (
              <p className="upcoming-events-label">{t('events.happeningNow')}</p>
            ) : (
              <div className="upcoming-events-countdown">
                <p className="upcoming-events-label">{t('landing.upcomingEvents.startsIn')}</p>
                <div className="upcoming-events-units" role="timer">
                  {([
                    ['days', days],
                    ['hours', hours],
                    ['minutes', minutes],
                  ] as const).map(([unit, value]) => (
                    <div key={unit}>
                      <strong className="num">{number.format(value)}</strong>
                      <span>{t(`common.${unit}`)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </article>
        ) : (
          <p className="upcoming-events-empty">{t('events.emptyCalendar')}</p>
        )}

        {next && (
          <article className="upcoming-events-secondary">
            <span className="upcoming-events-secondary-icon">
              {next.type === 'special-pooja' ? <Flame aria-hidden="true" /> : <CalendarDays aria-hidden="true" />}
            </span>
            <div>
              <h3>{localised(next, 'name')}</h3>
              <time dateTime={next.date.toISOString()}>
                {next.date.toLocaleDateString(dateLocale, { weekday: 'long', day: 'numeric', month: 'long' })}
              </time>
            </div>
            {next.type === 'special-pooja' && (
              <Link to="/seva" className="upcoming-events-action">
                {t('nav.seva')}
                <ArrowRight aria-hidden="true" />
              </Link>
            )}
            {next.type === 'annadanam' && (
              <Link to="/annadanam" className="upcoming-events-action">
                {t('nav.annadanam')}
                <ArrowRight aria-hidden="true" />
              </Link>
            )}
          </article>
        )}
      </div>

      <div className="upcoming-events-gallery">
        <figure className="upcoming-events-artwork">
          <img src={image.src} alt={image.alt} loading="lazy" decoding="async" />
          <figcaption>{image.caption}</figcaption>
        </figure>
        <div className="upcoming-events-thumbnails" role="group" aria-label={t('landing.upcomingEvents.gallery')}>
          {artwork.map(({ src, caption }) => (
            <button
              type="button"
              key={src}
              aria-label={caption}
              aria-pressed={image.src === src}
              onClick={() => setSelectedSrc(src)}
            >
              <img src={src} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
