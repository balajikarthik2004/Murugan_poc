import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, Clock, Compass, MapPin, Play, Shirt } from 'lucide-react';
import { DEITIES, DRESS_CODE, NEARBY_TEMPLES, TEMPLE, TEMPLE_RULES } from '@shared/index';
import { useDateFormat, useLanguage, useLocalisedField } from '@/hooks';
import { Badge, ButtonLink, Card } from '@/components/ui';
import { VelIcon } from '@/components/common';
import { TEMPLE_ASSETS } from '@/components/temple/TempleHero';
import { aboutTemple } from '@/i18n/aboutTemple';

const MILESTONES = ['2022', '2023', TEMPLE.statueConsecration, TEMPLE.kumbhabhishekam];

export default function TemplePage() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const localised = useLocalisedField();
  const { date, locale } = useDateFormat();
  const copy = aboutTemple[language];
  const number = new Intl.NumberFormat(locale);
  const timingRows = [
    [t('home.morningDarshan'), `${TEMPLE.timings.morning.open} – ${TEMPLE.timings.morning.close}`],
    [t('home.eveningDarshan'), `${TEMPLE.timings.evening.open} – ${TEMPLE.timings.evening.close}`],
    [t('home.abhishekamAt'), TEMPLE.timings.abhishekam],
    [t('home.deeparadhanaiAt'), TEMPLE.timings.deeparadhanai],
  ];

  return (
    <div className="[overflow-wrap:anywhere] [&_h1]:leading-[1.35] [&_h1]:[text-wrap:wrap] [&_h2]:leading-[1.4] [&_h2]:[text-wrap:wrap] [&_h3]:leading-[1.45] [&_h3]:[text-wrap:wrap] [&_p]:leading-relaxed">
      <section className="border-b border-temple-gold/35 bg-green-gradient text-ivory">
        <div className="container-page grid min-w-0 items-center gap-5 py-6 sm:py-8 lg:grid-cols-2 lg:gap-8">
          <div className="min-w-0 space-y-3">
            <p className="text-sm font-semibold text-temple-gold-300">{localised(TEMPLE, 'name')}</p>
            <h1 className="text-3xl font-bold text-ivory sm:text-4xl">{t('temple.title')}</h1>
            <p className="text-sm text-ivory/85 sm:text-base">{t('landing.aboutText')}</p>
            <div className="flex flex-wrap gap-2 pt-2">
              <a href="#temple-film" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-ivory/50 px-3 py-2 text-sm font-semibold text-ivory hover:bg-ivory/10">
                <Play className="h-4 w-4 shrink-0" aria-hidden />{t('landing.watch')}
              </a>
              <ButtonLink to="/contact" variant="secondary" className="h-auto min-h-11 py-2" leftIcon={<MapPin className="h-4 w-4 shrink-0" aria-hidden />}>
                {t('landing.directions')}
              </ButtonLink>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl border border-temple-gold/35">
            <img src={`${TEMPLE_ASSETS}about-temple-aerial.jpg`} alt={t('landing.aboutAlt')} className="aspect-[1.7] w-full object-cover object-[center_42%]" fetchPriority="high" />
          </div>
        </div>
      </section>

      <div className="container-page space-y-10 py-7 sm:space-y-12 sm:py-9">
        <section className="space-y-4" aria-labelledby="temple-history">
          <h2 className="text-2xl font-semibold" id="temple-history">{t('temple.historyTitle')}</h2>
          <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {MILESTONES.map((milestone, index) => (
              <li key={index} className="min-w-0 rounded-xl border border-line border-t-2 border-t-temple-gold bg-ivory-hi p-4">
                <p className="text-xs font-bold text-temple-gold-700">
                  {typeof milestone === 'string' ? milestone : date(milestone, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })}
                </p>
                <h3 className="mt-1.5 text-base font-semibold">{copy.history[index][0]}</h3>
                <p className="mt-1 text-sm text-ink-soft">{copy.history[index][1]}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="temple-film" className="grid scroll-mt-32 items-center gap-5 rounded-2xl border border-line bg-ivory-hi p-4 sm:p-6 lg:grid-cols-2 lg:gap-7" aria-labelledby="temple-architecture">
          <div className="min-w-0 space-y-3">
            <h2 id="temple-architecture" className="text-2xl font-semibold">{t('temple.architectureTitle')}</h2>
            <p className="text-sm text-ink-soft">{copy.architecture}</p>
            <dl className="grid grid-cols-2 gap-2">
              <Fact label={copy.height} value={`${number.format(TEMPLE.statueHeightFt)} ${copy.feet}`} />
              <Fact label={copy.location} value={copy.hilltop} />
            </dl>
          </div>
          <figure className="min-w-0">
            <video className="aspect-video w-full rounded-xl bg-temple-deep object-cover" controls playsInline preload="none"
              aria-label={t('landing.watch')} poster={`${TEMPLE_ASSETS}visit-complex.jpg`}>
              <source src={`${TEMPLE_ASSETS}temple-video.mp4`} type="video/mp4" />
              <a href={`${TEMPLE_ASSETS}temple-video.mp4`}>{t('landing.videoFallback')}</a>
            </video>
            <figcaption className="mt-2 text-sm text-ink-soft">{t('landing.watch')}</figcaption>
          </figure>
        </section>

        <section className="space-y-4" aria-labelledby="temple-deities">
          <h2 id="temple-deities" className="text-2xl font-semibold">{t('temple.deitiesTitle')}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {DEITIES.map((deity) => (
              <Card key={deity.id} className="min-w-0 space-y-2 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-temple-gold-100 text-temple-gold-700">
                    <VelIcon className="h-5 w-5" />
                  </span>
                  {deity.isPrimary && <Badge tone="gold" className="whitespace-normal leading-relaxed">{t('temple.primaryDeity')}</Badge>}
                </div>
                <div>
                  <h3 className="text-base font-semibold">{localised(deity, 'name')}</h3>
                  {!deity.isPrimary && <p className="text-xs font-medium text-temple-gold-700">{localised(deity, 'role')}</p>}
                </div>
                <p className="text-sm text-ink-soft">{localised(deity, 'description')}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="space-y-4" aria-labelledby="temple-visit-info">
          <h2 id="temple-visit-info" className="text-2xl font-semibold">{t('landing.essentials')}</h2>
          <div className="grid gap-3 lg:grid-cols-3">
            <Card className="min-w-0 space-y-3 p-4">
              <h3 className="flex items-start gap-2 text-base font-semibold"><Clock className="mt-0.5 h-5 w-5 shrink-0 text-temple-gold-700" aria-hidden />{t('temple.timingsTitle')}</h3>
              <dl className="divide-y divide-line">
                {timingRows.map(([label, value]) => (
                  <div key={label} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2 text-sm">
                    <dt className="min-w-0 leading-relaxed text-ink-soft">{label}</dt>
                    <dd className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-temple-deep">{value}</dd>
                  </div>
                ))}
              </dl>
              <Link to="/contact" className="inline-flex items-start gap-1.5 text-sm font-medium text-temple-deep underline underline-offset-2">
                {t('landing.confirm')}<ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              </Link>
            </Card>
            {[
              { title: t('temple.dressCodeTitle'), rules: DRESS_CODE, Icon: Shirt },
              { title: t('temple.rulesTitle'), rules: TEMPLE_RULES, Icon: Compass },
            ].map(({ title, rules, Icon }) => (
              <Card key={title} className="min-w-0 space-y-3 p-4">
                <h3 className="flex items-start gap-2 text-base font-semibold"><Icon className="mt-0.5 h-5 w-5 shrink-0 text-temple-gold-700" aria-hidden />{title}</h3>
                <ul className="space-y-2.5">
                  {rules.map((rule) => (
                    <li key={rule.en} lang={language === 'ta' ? 'ta' : 'en'} className="flex items-start gap-2 text-sm leading-relaxed text-ink-soft">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-temple-gold" aria-hidden />
                      <span className="min-w-0">{language === 'ta' ? rule.ta : rule.en}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </section>

        <section className="space-y-4" aria-labelledby="temple-nearby">
          <h2 id="temple-nearby" className="text-2xl font-semibold">{t('temple.nearbyTitle')}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {NEARBY_TEMPLES.map((item) => (
              <Card key={item.name} className="flex min-w-0 flex-wrap items-start justify-between gap-2 p-4">
                <div className="min-w-0">
                  <h3 className="text-base font-semibold">{localised(item, 'name')}</h3>
                  <p className="mt-1 text-xs text-ink-soft">{item.area === 'Hosur' ? t('landing.city') : copy.bagalurArea}</p>
                </div>
                <Badge tone="neutral" className="shrink-0">{number.format(item.distanceKm)} {copy.kilometre}</Badge>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-lg bg-ivory-lo p-3">
      <dt className="text-xs leading-relaxed text-ink-soft">{label}</dt>
      <dd className="mt-1 text-sm font-semibold leading-relaxed text-temple-deep">{value}</dd>
    </div>
  );
}
