import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarDays,
  Clock,
  HeartHandshake,
  Quote,
  Sparkles,
  Ticket,
  Users,
} from 'lucide-react';
import { DEITIES, TEMPLE, formatNumber } from '@shared/index';
import { getNextEvent, getTotalMealsServed } from '@/lib/services';
import { useCountdown, useLiveCrowd, useLocalisedField } from '@/hooks';
import { Badge, ButtonLink, Card, LiveBadge } from '@/components/ui';
import { CrowdMeter, KolamDivider, SectionTitle, VelIcon } from '@/components/common';
import { TempleHero } from '@/components/temple/TempleHero';

export default function HomePage() {
  const { t } = useTranslation();
  const { snapshot } = useLiveCrowd();
  const mealsServed = useMemo(() => getTotalMealsServed(), []);
  const localised = useLocalisedField();
  const nextEvent = useMemo(() => getNextEvent(), []);

  return (
    <>
      <TempleHero />

      {/* Live crowd strip */}
      <section className="border-b border-line bg-ivory-hi">
        <div className="container-wide flex flex-col gap-5 py-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
            <div className="flex items-center gap-3">
              <LiveBadge label={t('common.live')} />
              <span className="flex flex-col leading-tight">
                <span className="text-2xs font-bold uppercase tracking-wider text-ink-mute">
                  {t('crowd.totalInside')}
                </span>
                <span className="font-display text-xl font-bold text-temple-deep">
                  {formatNumber(snapshot.totalCount)}
                </span>
              </span>
            </div>

            <span className="flex flex-col leading-tight">
              <span className="text-2xs font-bold uppercase tracking-wider text-ink-mute">
                {t('crowd.waitTime')}
              </span>
              <span className="flex items-baseline gap-1 font-display text-xl font-bold text-temple-deep">
                <Clock className="h-4 w-4 self-center text-temple-gold-700" aria-hidden />~
                {snapshot.estimatedWaitMin}
                <span className="text-sm font-semibold">{t('common.minutes')}</span>
              </span>
            </span>

            <div className="w-full max-w-[15rem] sm:w-56">
              <CrowdMeter level={snapshot.overallDensity} showCount={false} />
            </div>
          </div>

          <Link
            to="/crowd"
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-line bg-ivory px-4 py-2.5 text-sm font-semibold text-temple-deep transition-all hover:border-temple-gold hover:bg-temple-gold-100 lg:self-auto"
          >
            {t('common.viewDetails')}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </section>

      {/* At a glance — the numbers that used to crowd the hero */}
      <section className="border-b border-line bg-ivory">
        <dl className="container-wide grid grid-cols-3 divide-x divide-line">
          <GlanceStat
            value={String(TEMPLE.statueHeightFt)}
            unit="ft"
            label={t('home.statueStat')}
          />
          <GlanceStat value="9" label={t('home.deitiesStat')} />
          <GlanceStat
            value={formatNumber(Math.round(mealsServed / 1000))}
            unit="K+"
            label={t('home.mealsStat')}
          />
        </dl>
      </section>

      {/* Quick actions */}
      <section className="kolam-dots bg-ivory py-12 sm:py-16">
        <div className="container-page">
          <SectionTitle title={t('home.quickActions')} className="mb-8" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <QuickAction
              to="/darshan"
              icon={<Ticket className="h-6 w-6" />}
              title={t('home.quickDarshan')}
              body={t('home.quickDarshanDesc')}
              delay={0}
            />
            <QuickAction
              to="/crowd"
              icon={<Users className="h-6 w-6" />}
              title={t('home.quickCrowd')}
              body={t('home.quickCrowdDesc')}
              delay={0.08}
            />
            <QuickAction
              to="/seva"
              icon={<Sparkles className="h-6 w-6" />}
              title={t('home.quickSeva')}
              body={t('home.quickSevaDesc')}
              delay={0.16}
            />
            <QuickAction
              to="/donate"
              icon={<HeartHandshake className="h-6 w-6" />}
              title={t('home.quickDonate')}
              body={t('home.quickDonateDesc')}
              delay={0.24}
            />
          </div>
        </div>
      </section>

      {/* Next festival countdown */}
      {nextEvent && (
        <section className="bg-maroon-gradient py-12 text-ivory sm:py-16">
          <div className="container-page flex flex-col items-center gap-6 text-center">
            <Badge tone="gold" icon={<CalendarDays className="h-3.5 w-3.5" />}>
              {t('home.nextFestival')}
            </Badge>
            <h2 className="text-balance font-display text-2xl sm:text-4xl">
              {localised(nextEvent, 'name')}
            </h2>
            <p className="max-w-2xl text-sm text-ivory/75">{localised(nextEvent, 'description')}</p>
            <Countdown target={nextEvent.date} />
            <ButtonLink to="/events" variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
              {t('common.viewAll')}
            </ButtonLink>
          </div>
        </section>
      )}

      {/* About */}
      <section className="bg-white py-12 sm:py-16">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2">
          <div className="space-y-4">
            <SectionTitle
              eyebrow="Hosur"
              title={t('home.aboutTitle')}
              align="left"
            />
            <p className="leading-relaxed text-slate">{t('home.aboutBody')}</p>
            <dl className="grid grid-cols-2 gap-4 pt-2">
              <Milestone
                value="8 Jun 2025"
                label={`${TEMPLE.statueHeightFt} ft statue consecrated`}
              />
              <Milestone value="3 Nov 2025" label="Maha Kumbhabhishekam" />
              <Milestone value="₹4 Cr" label="Construction investment" />
              <Milestone value="33 km" label="From Bangalore" />
            </dl>
            <ButtonLink to="/temple" variant="outline" rightIcon={<ArrowRight className="h-4 w-4" />}>
              {t('common.learnMore')}
            </ButtonLink>
          </div>

          <Card className="bg-ivory p-6">
            <div className="mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-temple-gold" aria-hidden />
              <h3 className="font-display text-lg text-maroon">{t('home.timingsTitle')}</h3>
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
            <KolamDivider className="mt-5 h-4 w-full text-temple-gold/40" />
          </Card>
        </div>
      </section>

      {/* Deities */}
      <section className="bg-ivory py-12 sm:py-16">
        <div className="container-page">
          <SectionTitle
            title={t('home.deitiesTitle')}
            subtitle={t('home.deitiesSubtitle')}
            className="mb-8"
          />
          <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2">
            {DEITIES.map((deity, index) => (
              <motion.article
                key={deity.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ delay: Math.min(index * 0.05, 0.3) }}
                className="card flex w-[16rem] shrink-0 snap-start flex-col gap-3 p-5"
              >
                <span className="grid h-12 w-12 place-items-center rounded-full bg-gold-gradient text-maroon-dark">
                  <VelIcon className="h-6 w-6" />
                </span>
                <div>
                  <h3 className="font-display text-lg text-maroon">{localised(deity, 'name')}</h3>
                  <p className="text-xs font-semibold uppercase tracking-wide text-temple-saffron">
                    {localised(deity, 'role')}
                  </p>
                </div>
                <p className="text-sm leading-relaxed text-slate">
                  {localised(deity, 'description')}
                </p>
                {deity.isPrimary && (
                  <Badge tone="gold" className="self-start">
                    {t('temple.primaryDeity')}
                  </Badge>
                )}
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-white py-12 sm:py-16">
        <div className="container-page">
          <SectionTitle title={t('home.testimonialsTitle')} className="mb-8" />
          <div className="grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <Card key={item.name} className="flex flex-col gap-4 bg-ivory-hi">
                <Quote className="h-6 w-6 shrink-0 text-temple-gold" aria-hidden />
                <blockquote className="flex-1 text-sm leading-relaxed text-ink-soft">
                  {localised(item, 'quote')}
                </blockquote>
                <div className="border-t border-line pt-3">
                  <p className="text-sm font-semibold text-temple-deep">
                    {localised(item, 'name')}
                  </p>
                  <p className="text-xs text-ink-mute">{localised(item, 'from')}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

/* ---------------------------------------------------------------- Pieces */

function GlanceStat({ value, unit, label }: { value: string; unit?: string; label: string }) {
  return (
    <div className="flex flex-col items-center px-3 py-7 text-center sm:py-9">
      <dd className="flex items-baseline gap-0.5 font-display text-3xl font-bold text-temple-deep sm:text-4xl">
        {value}
        {unit && <span className="text-lg font-semibold text-temple-gold-700">{unit}</span>}
      </dd>
      <dt className="mt-2 max-w-[11rem] text-xs font-medium leading-snug text-ink-mute">{label}</dt>
    </div>
  );
}

function QuickAction({
  to,
  icon,
  title,
  body,
  delay,
}: {
  to: string;
  icon: React.ReactNode;
  title: string;
  body: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ delay }}
    >
      <Link
        to={to}
        className="glass-card group flex h-full flex-col gap-3.5 p-6 rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-lift hover:border-temple-gold/40"
      >
        <span className="grid h-12 w-12 place-items-center rounded-xl bg-gold-gradient text-white shadow-soft transition-transform group-hover:scale-105">
          {icon}
        </span>
        <h3 className="font-display text-lg font-bold text-maroon">{title}</h3>
        <p className="flex-1 text-sm text-slate leading-relaxed">{body}</p>
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-temple-gold group-hover:text-maroon transition-colors">
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
        </span>
      </Link>
    </motion.div>
  );
}

function Countdown({ target }: { target: Date }) {
  const { t } = useTranslation();
  const { days, hours, minutes, seconds, isPast } = useCountdown(target);

  if (isPast) {
    return <Badge tone="crimson">{t('events.happeningNow')}</Badge>;
  }

  const units = [
    { value: days, label: t('common.days') },
    { value: hours, label: t('common.hours') },
    { value: minutes, label: t('common.minutes') },
    { value: seconds, label: 'sec' },
  ];

  return (
    <div className="flex gap-3 sm:gap-5">
      {units.map((unit) => (
        <div
          key={unit.label}
          className="flex min-w-[4.5rem] flex-col items-center rounded-2xl bg-white/10 px-3.5 py-3 ring-1 ring-temple-gold/40 backdrop-blur-sm shadow-xs"
        >
          <span className="font-display text-2xl font-bold text-temple-gold sm:text-3xl">
            {String(unit.value).padStart(2, '0')}
          </span>
          <span className="text-[0.65rem] uppercase tracking-wider text-ivory/70 font-semibold">
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
}

function Milestone({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl border border-sand bg-ivory-warm p-4 shadow-2xs">
      <dt className="font-display text-lg font-bold text-maroon">{value}</dt>
      <dd className="text-xs text-slate mt-0.5">{label}</dd>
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

/**
 * Illustrative devotee quotes for the prototype — not real testimonials.
 * Each carries Tamil and Hindi, because a Tamil-first site showing only
 * English quotes is exactly the sort of detail the committee will notice.
 */
const TESTIMONIALS = [
  {
    quote:
      'We climbed the steps at dawn on Krithigai day. Seeing the 92-foot Murugan catch the first light is something I will not forget.',
    quoteTA:
      'கிருத்திகை அன்று விடியற்காலையில் படிகள் ஏறினோம். 92 அடி முருகன் முதல் ஒளியில் மின்னுவதை பார்த்தது மறக்க முடியாதது.',
    quoteHI:
      'कृत्तिका के दिन भोर में हम सीढ़ियाँ चढ़े। 92 फुट के मुरुगन पर पहली किरण पड़ते देखना भुलाया नहीं जा सकता।',
    name: 'R. Saravanan',
    nameTA: 'ரா. சரவணன்',
    nameHI: 'आर. सरवणन',
    from: 'Thillai Nagar, Hosur',
    fromTA: 'தில்லை நகர், ஓசூர்',
    fromHI: 'तिल्लै नगर, होसुर',
  },
  {
    quote:
      'Booking the darshan token meant we walked straight in with our parents instead of standing in the sun. The queue estimate was accurate.',
    quoteTA:
      'தரிசன டோக்கன் பதிவு செய்ததால் பெற்றோருடன் வெயிலில் நிற்காமல் நேரடியாக உள்ளே சென்றோம். காத்திருப்பு நேரக் கணிப்பு சரியாக இருந்தது.',
    quoteHI:
      'दर्शन टोकन बुक करने से हम माता-पिता के साथ धूप में खड़े हुए बिना सीधे अंदर गए। प्रतीक्षा समय का अनुमान सही था।',
    name: 'S. Vijayalakshmi',
    nameTA: 'சு. விஜயலட்சுமி',
    nameHI: 'एस. विजयलक्ष्मी',
    from: 'Electronic City, Bangalore',
    fromTA: 'எலக்ட்ரானிக் சிட்டி, பெங்களூரு',
    fromHI: 'इलेक्ट्रॉनिक सिटी, बेंगलुरु',
  },
  {
    quote:
      'The annadanam hall served our whole family after darshan. Clean, organised and run entirely by volunteers.',
    quoteTA:
      'தரிசனத்திற்குப் பிறகு அன்னதான மண்டபத்தில் எங்கள் குடும்பம் முழுவதும் உணவருந்தியது. சுத்தமாகவும் ஒழுங்காகவும், முற்றிலும் தொண்டர்களால் நடத்தப்படுகிறது.',
    quoteHI:
      'दर्शन के बाद अन्नदान हॉल में हमारे पूरे परिवार ने भोजन किया। स्वच्छ, व्यवस्थित और पूरी तरह स्वयंसेवकों द्वारा संचालित।',
    name: 'K. Manikandan',
    nameTA: 'கா. மணிகண்டன்',
    nameHI: 'के. मणिकंदन',
    from: 'Krishnagiri',
    fromTA: 'கிருஷ்ணகிரி',
    fromHI: 'कृष्णगिरि',
  },
];
