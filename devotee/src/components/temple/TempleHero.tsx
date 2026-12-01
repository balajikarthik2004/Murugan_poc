import { useRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CalendarDays, MapPin, Play, X } from 'lucide-react';
import { TEMPLE } from '@shared/index';
import { GopuramIcon, VelIcon } from '@/components/common';
import { useLocalisedField } from '@/hooks';

export const TEMPLE_ASSETS = '/assets/temple/';

export function TempleRule() {
  return <div className="temple-rule" aria-hidden="true"><VelIcon /></div>;
}

export function TempleDialog({
  title, trigger, children, wide = false,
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
              <button type="submit" aria-label={t('common.close')} autoFocus><X aria-hidden="true" /></button>
            </form>
          </div>
          {children}
        </div>
      </dialog>
    </>
  );
}

export function TempleHero() {
  const { t } = useTranslation();
  const localised = useLocalisedField();

  return (
    <section className="temple-hero" aria-labelledby="temple-title">
      <img
        className="temple-hero-image"
        src={`${TEMPLE_ASSETS}hero-temple.png`}
        alt={t('landing.heroAlt')}
        fetchPriority="high"
      />
      <div className="temple-hero-inner">
        <h1 id="temple-title">{localised(TEMPLE, 'name')}</h1>
        <p className="temple-hero-tagline">{t('landing.tagline')}</p>
        <TempleRule />
        <p className="temple-hero-location"><MapPin aria-hidden="true" />{t('landing.location')}</p>
        <div className="temple-hero-actions">
          <a href="#visit" className="temple-button temple-button-gold">
            <CalendarDays aria-hidden="true" />{t('landing.plan')}<ArrowRight aria-hidden="true" />
          </a>
          <a href="#about" className="temple-button temple-button-outline">
            <GopuramIcon />{t('landing.explore')}
          </a>
        </div>
        <TempleDialog
          title={t('landing.watch')}
          wide
          trigger={(open) => (
            <button type="button" className="temple-watch" onClick={open}>
              <span><Play aria-hidden="true" fill="currentColor" /></span>{t('landing.watch')}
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
    </section>
  );
}
