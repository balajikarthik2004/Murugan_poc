import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Clock, Compass, Play, Shirt, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import {
  DEITIES,
  DRESS_CODE,
  NEARBY_TEMPLES,
  TEMPLE,
  TEMPLE_RULES,
} from '@shared/index';
import { useLanguage, useLocalisedField } from '@/hooks';
import { Badge, Button, Card, CardTitle } from '@/components/ui';
import {
  GopuramIcon,
  KolamDivider,
  PageHeader,
  SectionTitle,
  VelIcon,
} from '@/components/common';

const TIMELINE = [
  {
    year: '2022',
    title: 'Hill site consecrated for the project',
    body: 'The temple committee secured the hillside on Bagalur Road, opposite the new Municipality, and began levelling work.',
  },
  {
    year: '2023',
    title: 'Construction begins',
    body: 'A ₹4 crore build commenced — the first Murugan temple raised on a hill in Hosur, joining the Shivan and Venkateshwara hill temples.',
  },
  {
    year: '8 June 2025',
    title: '92-foot statue consecrated',
    body: 'The 92-foot Lord Muruga was consecrated on the summit and drew attention as one of the tallest Murugan statues anywhere.',
  },
  {
    year: '3 November 2025',
    title: 'Maha Kumbhabhishekam',
    body: 'Thousands of devotees from Hosur and the surrounding districts attended the Maha Kumbhabhishekam.',
  },
  {
    year: 'Today',
    title: 'A living hill shrine',
    body: 'Daily poojas, annadanam for every visitor, and a festival calendar anchored on Sashti, Thaipusam and Karthikai Deepam.',
  },
];

export default function TemplePage() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const localised = useLocalisedField();

  return (
    <>
      <PageHeader title={t('temple.title')} subtitle={t('temple.subtitle')} />

      <div className="container-page space-y-14 py-10">
        {/* Virtual tour */}
        <section className="overflow-hidden rounded-xl bg-maroon-gradient">
          <div className="grid items-center gap-6 p-8 lg:grid-cols-2">
            <div className="space-y-4 text-ivory">
              <Badge tone="gold">{t('temple.tourTitle')}</Badge>
              <h2 className="font-display text-2xl sm:text-3xl">{t('temple.tourTitle')}</h2>
              <p className="text-sm text-ivory/75">{t('temple.tourBody')}</p>
              <Button
                leftIcon={<Play className="h-4 w-4" />}
                onClick={() => toast.info(t('temple.tourComingSoon'))}
              >
                {t('temple.tourCta')}
              </Button>
            </div>
            <div className="relative grid aspect-video place-items-center rounded-xl bg-maroon-dark/60 ring-1 ring-temple-gold/20">
              <GopuramIcon className="h-20 w-20 text-temple-gold/40" />
              <span className="absolute bottom-3 text-xs text-ivory/50">
                {t('temple.tourComingSoon')}
              </span>
            </div>
          </div>
        </section>

        {/* History */}
        <section className="space-y-8">
          <SectionTitle title={t('temple.historyTitle')} />
          <ol className="relative mx-auto max-w-3xl space-y-8 border-l-2 border-temple-gold/30 pl-6">
            {TIMELINE.map((item, index) => (
              <motion.li
                key={item.year}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ delay: Math.min(index * 0.08, 0.3) }}
                className="relative"
              >
                <span className="absolute -left-[1.9rem] top-1 grid h-5 w-5 place-items-center rounded-full bg-gold-gradient">
                  <span className="h-1.5 w-1.5 rounded-full bg-maroon-dark" />
                </span>
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-temple-saffron">
                  {item.year}
                </p>
                <h3 className="font-display text-lg text-maroon">{item.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate">{item.body}</p>
              </motion.li>
            ))}
          </ol>
        </section>

        {/* Deities */}
        <section className="space-y-8">
          <SectionTitle title={t('temple.deitiesTitle')} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {DEITIES.map((deity, index) => (
              <motion.article
                key={deity.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ delay: Math.min(index * 0.05, 0.25) }}
                className="card flex flex-col gap-3 p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-gold-gradient text-maroon-dark">
                    <VelIcon className="h-6 w-6" />
                  </span>
                  {deity.isPrimary && <Badge tone="crimson">{t('temple.primaryDeity')}</Badge>}
                </div>
                <div>
                  <h3 className="font-display text-lg text-maroon">{localised(deity, 'name')}</h3>
                  <p className="text-xs font-semibold uppercase tracking-wide text-temple-saffron">
                    {localised(deity, 'role')}
                  </p>
                </div>
                <p className="text-sm leading-relaxed text-slate">
                  {localised(deity, 'description')}
                </p>
              </motion.article>
            ))}
          </div>
        </section>

        {/* Architecture */}
        <section className="grid items-center gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <SectionTitle title={t('temple.architectureTitle')} align="left" />
            <p className="leading-relaxed text-slate">
              The complex follows traditional Tamil temple grammar adapted to a hillside: a
              gopuram-marked entry at the base, a stepped ascent, a prakaram ringed with parivara
              sannadhis, and the moolasthanam at the summit beneath the 92-foot statue. Modern
              amenities — wide stairways with handrails, restrooms, spacious parking and a
              dedicated annadanam hall — are built into the plan rather than added later.
            </p>
            <dl className="grid grid-cols-2 gap-3">
              <Spec label="Statue height" value={`${TEMPLE.statueHeightFt} ft`} />
              <Spec label="Sannadhis" value="9" />
              <Spec label="Investment" value="₹4 Cr" />
              <Spec label="Elevation" value="Hilltop" />
            </dl>
          </div>
          <Card className="bg-ivory">
            <div className="grid aspect-square place-items-center">
              <GopuramIcon className="h-40 w-40 text-temple-gold/50" />
            </div>
            <KolamDivider className="mt-2 h-4 w-full text-temple-gold/40" />
          </Card>
        </section>

        {/* Timings, dress code, rules */}
        <section className="grid gap-5 lg:grid-cols-3">
          <Card className="space-y-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-temple-gold" aria-hidden />
              <CardTitle>{t('temple.timingsTitle')}</CardTitle>
            </div>
            <dl className="divide-y divide-maroon/10">
              <TimingRow
                label={t('home.morningDarshan')}
                value={`${TEMPLE.timings.morning.open} – ${TEMPLE.timings.morning.close}`}
              />
              <TimingRow
                label={t('home.eveningDarshan')}
                value={`${TEMPLE.timings.evening.open} – ${TEMPLE.timings.evening.close}`}
              />
              <TimingRow label={t('home.abhishekamAt')} value={TEMPLE.timings.abhishekam} />
              <TimingRow label={t('home.deeparadhanaiAt')} value={TEMPLE.timings.deeparadhanai} />
            </dl>
          </Card>

          <Card className="space-y-4">
            <div className="flex items-center gap-2">
              <Shirt className="h-5 w-5 text-temple-gold" aria-hidden />
              <CardTitle>{t('temple.dressCodeTitle')}</CardTitle>
            </div>
            <ul className="space-y-2.5">
              {DRESS_CODE.map((rule) => (
                <li key={rule.en} className="flex gap-2 text-sm text-slate">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-temple-saffron" aria-hidden />
                  {language === 'ta' ? rule.ta : rule.en}
                </li>
              ))}
            </ul>
          </Card>

          <Card className="space-y-4">
            <div className="flex items-center gap-2">
              <Compass className="h-5 w-5 text-temple-gold" aria-hidden />
              <CardTitle>{t('temple.rulesTitle')}</CardTitle>
            </div>
            <ul className="space-y-2.5">
              {TEMPLE_RULES.map((rule) => (
                <li key={rule.en} className="flex gap-2 text-sm text-slate">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-temple-gold" aria-hidden />
                  {language === 'ta' ? rule.ta : rule.en}
                </li>
              ))}
            </ul>
          </Card>
        </section>

        {/* Nearby */}
        <section className="space-y-5">
          <SectionTitle title={t('temple.nearbyTitle')} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {NEARBY_TEMPLES.map((item) => (
              <Card key={item.name} className="flex items-center justify-between gap-3 bg-ivory">
                <div>
                  <p className="font-display text-base text-maroon">
                    {localised(item, 'name')}
                  </p>
                  <p className="text-xs text-slate">{item.area}</p>
                </div>
                <Badge tone="neutral" className="shrink-0 font-mono">
                  {item.distanceKm} km
                </Badge>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-maroon/10 bg-ivory p-3">
      <dt className="text-xs text-slate">{label}</dt>
      <dd className="font-display text-base text-maroon">{value}</dd>
    </div>
  );
}

function TimingRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2.5">
      <dt className="text-sm text-slate">{label}</dt>
      <dd className="font-mono text-sm font-semibold text-maroon">{value}</dd>
    </div>
  );
}
