import { useRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CalendarDays, MapPin, Play, X } from 'lucide-react';
import { TEMPLE } from '@shared/index';
import { GopuramIcon, VelIcon } from '@/components/common';
import { useLocalisedField } from '@/hooks';

export const TEMPLE_ASSETS = '/assets/temple/';

/** Gold hairline with a vel at its centre — the section marker used sitewide. */
export function TempleRule() {
  return (
    <div className="temple-rule" aria-hidden="true">
      <VelIcon />
    </div>
  );
}

export function TempleDialog({
  title,
  trigger,
  children,
  wide = false,
}: {
  title: string;
  trigger: (open: () => void) => ReactNode;
  children: ReactNode;
  wide?: boolean;
}) {
  const { t } = useTranslation();
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      {trigger(() => dialog.current?.showModal())}
      <dialog
        ref={dialog}
        className={wide ? 'temple-dialog temple-dialog-wide' : 'temple-dialog'}
        aria-label={title}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onClose={(event) => event.currentTarget.querySelector('video')?.pause()}
      >
        <div className="temple-dialog-panel">
          <div className="temple-dialog-heading">
            <h2>{title}</h2>
            <form method="dialog">
              <button type="submit" aria-label={t('common.close')} autoFocus>
                <X aria-hidden="true" />
              </button>
            </form>
          </div>
          {children}
        </div>
      </dialog>
    </>
  );
}

/**
 * The landing hero — deep forest green on the left fading smoothly into the
 * hilltop gopuram and "ஓம் முருகா" sign on the right.
 */
export function TempleHero() {
  const { t } = useTranslation();
  const localised = useLocalisedField();

  return (
    <section className="hero" aria-labelledby="temple-title">
      <picture className="hero-image">
        <source
          media="(max-width: 700px)"
          srcSet={`${TEMPLE_ASSETS}temple-cleaned-portrait.png`}
        />
        <img src={`${TEMPLE_ASSETS}hero-temple.png`} alt={t('landing.heroAlt')} fetchPriority="high" />
      </picture>
      <div className="hero-scrim" aria-hidden="true" />

      <div className="hero-inner">
        <h1 id="temple-title" className="hero-title">
          {localised(TEMPLE, 'name')}
        </h1>
        <p className="hero-tagline">{t('landing.tagline')}</p>
        <TempleRule />

        <p className="hero-place">
          <MapPin aria-hidden="true" />
          {t('landing.location')}
        </p>

        <div className="hero-actions">
          <Link to="/contact" className="hero-btn hero-btn-gold">
            <CalendarDays aria-hidden="true" />
            {t('landing.plan')}
            <ArrowRight aria-hidden="true" />
          </Link>
          <Link to="/temple" className="hero-btn hero-btn-outline">
            <GopuramIcon aria-hidden="true" />
            {t('landing.explore')}
          </Link>
        </div>

        <div className="hero-watch-row">
          <TempleDialog
            title={t('landing.watch')}
            wide
            trigger={(open) => (
              <button type="button" className="temple-watch" onClick={open}>
                <span>
                  <Play aria-hidden="true" fill="currentColor" />
                </span>
                {t('landing.watch')}
              </button>
            )}
          >
            <video
              aria-label={t('landing.watch')}
              controls
              playsInline
              preload="none"
              poster={`${TEMPLE_ASSETS}visit-complex.jpg`}
            >
              <source src={`${TEMPLE_ASSETS}temple-video.mp4`} type="video/mp4" />
              <a href={`${TEMPLE_ASSETS}temple-video.mp4`}>{t('landing.videoFallback')}</a>
            </video>
          </TempleDialog>
        </div>
      </div>
    </section>
  );
}
