import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Accessibility, ArrowRight, CalendarDays, Clock, ExternalLink, Footprints,
  History, Hourglass, Info, MapPin, Users, UsersRound,
} from 'lucide-react';
import { TEMPLE } from '@shared/index';
import { useLiveCrowd } from '@/hooks';
import { GopuramIcon, LotusIcon, PeacockIcon } from '@/components/common';
import { TEMPLE_ASSETS, TempleDialog, TempleHero, TempleRule } from '@/components/temple/TempleHero';
import './HomePage.css';

const FEATURE_CARDS = [
  { to: '/darshan', title: 'nav.darshan', key: 'darshan', image: 'darshan-gopuram.jpg', Icon: LotusIcon },
  { to: '/crowd', title: 'landing.crowd', key: 'crowd', image: 'crowd-approach.jpg', Icon: UsersRound },
  { to: '/events', title: 'nav.events', key: 'festivals', image: 'festival-card-lamp.png', Icon: CalendarDays },
] as const;

const VISIT_DETAILS = [
  { key: 'approach', Icon: Footprints },
  { key: 'entrance', Icon: GopuramIcon },
  { key: 'access', Icon: Accessibility },
  { key: 'details', Icon: Info },
] as const;

const SHRINES = [
  { key: 'murugan', image: 'shrine-murugan-illustration.png' },
  { key: 'ganapathi', image: 'shrine-ganapathi-illustration.png' },
  { key: 'idumban', image: 'shrine-idumban-illustration.png' },
] as const;

const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${TEMPLE.coordinates.lat},${TEMPLE.coordinates.lng}`;

function TempleImage({ image, alt, className }: { image: string; alt: string; className?: string }) {
  return <img className={className} src={TEMPLE_ASSETS + image} alt={alt} loading="lazy" decoding="async" />;
}

function CrowdSummary() {
  const { t, i18n } = useTranslation();
  const { snapshot } = useLiveCrowd();
  const updated = new Intl.DateTimeFormat(i18n.language + '-IN', {
    hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata',
  }).format(snapshot.takenAt);

  const metrics = [
    { label: 'level', value: t(`density.${snapshot.overallDensity}`), Icon: Users },
    { label: 'wait', value: `${snapshot.estimatedWaitMin} ${t('common.minutes')}`, Icon: Hourglass },
    { label: 'updated', value: <time dateTime={snapshot.takenAt.toISOString()}>{updated}</time>, Icon: History },
  ];

  return (
    <section className="temple-status" aria-labelledby="temple-today">
      <div className="temple-status-heading">
        <div>
          <h2 id="temple-today">{t('landing.today')}</h2>
          <span className="temple-demo">{t('landing.demo')}</span>
        </div>
        <Link className="temple-button temple-status-link" to="/crowd">
          {t('landing.status')}<ArrowRight aria-hidden="true" />
        </Link>
      </div>
      <dl className="temple-metrics">
        {metrics.map(({ label, value, Icon }) => (
          <div key={label}>
            <Icon aria-hidden="true" />
            <div><dt>{t(`landing.${label}`)}</dt><dd>{value}</dd></div>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function HomePage() {
  const { t } = useTranslation();

  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id === 'visit' || id === 'about') {
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
    }
  }, []);

  return (
    <div className="temple-landing">
      <TempleHero />

      <div className="temple-wrap temple-overview">
        <CrowdSummary />
        <TempleRule />
        <div className="temple-feature-grid">
          {FEATURE_CARDS.map(({ to, title, key, image, Icon }) => (
            <Link key={to} to={to} className="temple-feature">
              <TempleImage image={image} alt={t(key === 'festivals' ? 'landing.lampsAlt' : `landing.${key}Alt`)} />
              <div className="temple-feature-copy">
                <h2><Icon aria-hidden="true" />{t(title)}</h2>
                <p>{t(`landing.${key}Text`)}</p>
                <span className="temple-card-arrow"><ArrowRight aria-hidden="true" /></span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <section className="temple-visit" id="visit" aria-labelledby="temple-visit-title">
        <div className="temple-visit-media">
          <TempleImage image="visit-complex.jpg" alt={t('landing.visitAlt')} />
        </div>
        <div className="temple-visit-copy">
          <TempleRule />
          <h2 id="temple-visit-title">{t('landing.visit')}</h2>
          <p>{t('landing.visitText')}</p>
          <dl>
            {VISIT_DETAILS.map(({ key, Icon }) => (
              <div key={key}>
                <Icon aria-hidden="true" />
                <div><dt>{t(`landing.${key}`)}</dt><dd>{t(`landing.${key}Text`)}</dd></div>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="temple-festivals" aria-labelledby="temple-festival-title">
        <div className="temple-festival-media">
          <TempleImage image="festival-lamps.png" alt={t('landing.lampsAlt')} />
        </div>
        <div className="temple-festival-copy">
          <p className="temple-eyebrow">{t('nav.events')}</p>
          <h2 id="temple-festival-title">{t('landing.specialWorship')}</h2>
          <p className="temple-festival-intro">{t('landing.worshipText')}</p>
          <article className="temple-festival-card" aria-labelledby="temple-sashti-title">
            <TempleImage image="kandha-sashti-vel.png" alt={t('landing.velAlt')} />
            <div>
              <h3 id="temple-sashti-title">{t('landing.sashti')}</h3>
              <p>{t('landing.sashtiText')}</p>
            </div>
            <div className="temple-programme">
              <CalendarDays aria-hidden="true" />
              <div><strong>{t('landing.programme')}</strong><p>{t('landing.confirm')}</p></div>
            </div>
          </article>
          <Link to="/events" className="temple-button temple-button-green">
            <CalendarDays aria-hidden="true" />{t('landing.schedule')}<ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </section>

      <div className="temple-wrap temple-history">
        <section className="temple-about" id="about" aria-labelledby="temple-about-title">
          <TempleImage image="about-temple-aerial.jpg" alt={t('landing.aboutAlt')} />
          <div>
            <PeacockIcon className="temple-about-mark" />
            <p className="temple-eyebrow">{t('landing.about')}</p>
            <h2 id="temple-about-title"><Link to="/temple">{t('home.heroTitle')}</Link></h2>
            <p>{t('landing.aboutText')}</p>
            <TempleRule />
          </div>
        </section>

        <section className="temple-shrines" aria-labelledby="temple-shrines-title">
          <h2 id="temple-shrines-title">{t('landing.shrines')}</h2>
          <TempleRule />
          <p>{t('landing.shrineIntro')}</p>
          <div className="temple-shrine-grid">
            {SHRINES.map(({ key, image }) => {
              const name = t(`landing.${key}`);
              const description = t(`landing.${key}Text`);
              return (
                <TempleDialog key={key} title={name} trigger={(open) => (
                  <button type="button" className="temple-shrine-card" onClick={open}>
                    <TempleImage image={image} alt={t('landing.illustration', { name })} />
                    <span><strong>{name}</strong><span>{key === 'murugan' ? description : t('landing.confirm')}</span></span>
                  </button>
                )}>
                  <p>{description}</p>
                  {key === 'murugan' && <Link className="temple-dialog-link" to="/temple">{t('landing.about')}</Link>}
                </TempleDialog>
              );
            })}
          </div>
        </section>

        <section className="temple-essentials" aria-labelledby="temple-essentials-title">
          <div><LotusIcon /><div><h2 id="temple-essentials-title">{t('landing.essentials')}</h2><p>{t('landing.essentialsText')}</p></div></div>
          <div><Clock aria-hidden="true" /><div><h3>{t('landing.hours')}</h3><span>{t('landing.confirm')}</span></div></div>
          <div id="directions"><MapPin aria-hidden="true" /><div><h3>{t('landing.route')}</h3>
            <a href={directionsUrl} target="_blank" rel="noreferrer">{t('landing.directions')}<ExternalLink aria-hidden="true" /></a>
          </div></div>
        </section>
      </div>
    </div>
  );
}
