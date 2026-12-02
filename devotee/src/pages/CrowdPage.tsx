import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, ArrowUpRight, Car, Clock, Info, Users } from 'lucide-react';
import {
  DENSITY_COLORS,
  PARKING_CONFIG,
  densityRank,
  formatNumber,
  occupancyPct,
  timeToClearMin,
  type Zone,
} from '@shared/index';
import { getBestTimes, getDailyCurve, getParkingSummary } from '@/lib/services';
import { useLiveCrowd, useLocalisedField } from '@/hooks';
import { Badge, Card, CardTitle, Modal, ProgressBar } from '@/components/ui';
import { CrowdMeter, PageHeader, TrendArrow } from '@/components/common';
import { TempleLayoutMap } from '@/components/temple/TempleLayoutMap';
import { dateLocale } from '@/i18n';

export default function CrowdPage() {
  const { t } = useTranslation();

  const { snapshot, trend } = useLiveCrowd();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = snapshot.zones.find((zone) => zone.id === selectedId) ?? null;
  const closeZone = useCallback(() => setSelectedId(null), []);

  const curve = useMemo(() => getDailyCurve(), []);
  const bestTimes = useMemo(() => getBestTimes(), []);
  const parking = useMemo(() => getParkingSummary(snapshot.takenAt), [snapshot.takenAt]);

  const isBusy = densityRank(snapshot.overallDensity) >= 2;
  const updated = new Intl.DateTimeFormat(dateLocale, {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    timeZone: 'Asia/Kolkata',
    timeZoneName: 'short',
  }).format(snapshot.takenAt);

  return (
    <>
      <PageHeader
        title={t('crowd.title')}
        subtitle={t('landing.simulated')}
        action={<Badge tone="gold" className="self-start sm:self-auto">{t('landing.demo')}</Badge>}
      />

      <div className="container-page space-y-8 py-6 sm:py-8">
        {/* Headline numbers */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-slate">
              <Users className="h-4 w-4" aria-hidden />
              <span className="text-sm">{t('crowd.totalInside')}</span>
            </div>
            <p className="font-display text-3xl font-semibold tabular-nums text-temple-deep" data-crowd-total={snapshot.totalCount}>
              {formatNumber(snapshot.totalCount)}
            </p>
            <TrendArrow trend={trend} />
          </Card>

          <Card className="flex flex-col gap-2">
            <span className="text-sm text-slate">{t('crowd.overall')}</span>
            <CrowdMeter level={snapshot.overallDensity} showCount={false} size="lg" />
          </Card>

          <Card className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-slate">
              <Clock className="h-4 w-4" aria-hidden />
              <span className="text-sm">{t('crowd.waitTime')}</span>
            </div>
            <p className="font-display text-3xl font-semibold tabular-nums text-temple-deep">
              ~{snapshot.estimatedWaitMin}
              <span className="ml-1 text-base font-normal text-slate">{t('common.minutes')}</span>
            </p>
          </Card>
        </div>

        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-soft">
          <Clock className="h-4 w-4 shrink-0 text-temple-gold-700" aria-hidden />
          {t('landing.updated')}
          <time className="font-medium tabular-nums text-temple-deep" dateTime={snapshot.takenAt.toISOString()}>{updated}</time>
        </p>

        {/* Advisory */}
        <div
          className={cnAdvisory(isBusy)}
          role="status"
        >
          {isBusy ? (
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
          ) : (
            <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
          )}
          <div>
            <p className="text-sm font-semibold">{t('crowd.advisory')}</p>
            <p className="text-sm">{isBusy ? t('crowd.advisoryHigh') : t('crowd.advisoryLow')}</p>
          </div>
        </div>

        <section className="space-y-4" aria-labelledby="crowd-layout-heading">
          <h2 id="crowd-layout-heading" className="font-display text-2xl font-semibold text-temple-deep">{t('crowd.mapTitle')}</h2>
          <TempleLayoutMap />
        </section>

        {/* Zone cards */}
        <section className="space-y-4" aria-labelledby="crowd-zones-heading">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="crowd-zones-heading" className="font-display text-xl font-semibold text-temple-deep">{t('crowd.zonesTitle')}</h2>
              <p className="mt-1 text-sm text-ink-soft">{t('crowd.mapHint')}</p>
            </div>
            <Legend />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {snapshot.zones.map((zone) => (
              <ZoneCard key={zone.id} zone={zone} onOpen={() => setSelectedId(zone.id)} />
            ))}
          </div>
        </section>

        {/* Best time to visit */}
        <section className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardTitle className="mb-1">{t('crowd.bestTimeTitle')}</CardTitle>
            <p className="mb-4 text-sm text-slate">{t('crowd.bestTimeSubtitle')}</p>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={curve} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="crowdFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#D99628" stopOpacity={0.55} />
                      <stop offset="100%" stopColor="#D99628" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(11,47,37,0.08)" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: '#76847D' }}
                    tickLine={false}
                    axisLine={false}
                    interval={1}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#76847D' }} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: '1px solid rgba(232,226,213,0.9)',
                      boxShadow: '0 4px 14px rgba(11,47,37,0.06)',
                      fontSize: 12,
                      backgroundColor: '#FFFDF9',
                    }}
                    formatter={(value: number) => [formatNumber(value), t('common.people')]}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#D99628"
                    strokeWidth={2.5}
                    fill="url(#crowdFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {bestTimes.map((slot) => (
                <Badge key={slot.label} tone="green">
                  {slot.label}
                </Badge>
              ))}
            </div>
          </Card>

          <Card>
            <div className="mb-4 flex items-center gap-2">
              <Car className="h-5 w-5 text-temple-gold" aria-hidden />
              <CardTitle>{t('crowd.parkingTitle')}</CardTitle>
            </div>
            <ul className="space-y-4">
              {parking.map((zone) => (
                <li key={zone.zone} className="space-y-1.5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-medium text-charcoal">
                      {PARKING_CONFIG[zone.zone].label}
                    </span>
                    <span className="font-mono text-sm text-maroon">
                      {zone.available} {t('crowd.slotsFree')}
                    </span>
                  </div>
                  <ProgressBar
                    value={zone.occupied}
                    max={zone.total}
                    tone={zone.occupancyPct > 90 ? 'crimson' : zone.occupancyPct > 70 ? 'saffron' : 'green'}
                    label={`${PARKING_CONFIG[zone.zone].label} ${zone.occupancyPct}% ${t('crowd.occupied')}`}
                  />
                  <p className="text-xs text-slate">
                    {zone.occupied} / {zone.total} {t('crowd.occupied')}
                  </p>
                </li>
              ))}
            </ul>
            <Link
              to="/contact"
              className="mt-4 inline-block text-sm font-semibold text-temple-crimson hover:underline"
            >
              {t('contact.directionsTitle')}
            </Link>
          </Card>
        </section>
      </div>

      <ZoneModal zone={selected} onClose={closeZone} />
    </>
  );
}

/* ---------------------------------------------------------------- Pieces */

function cnAdvisory(isBusy: boolean) {
  return [
    'flex items-start gap-3 rounded-xl border px-4 py-3 transition-colors',
    isBusy
      ? 'bg-[#FDECEA] border-[#F8D4D1] text-[#97322c]'
      : 'bg-[#E9F4EE] border-[#CFE7DA] text-[#20553e]',
  ].join(' ');
}

function Legend() {
  const { t } = useTranslation();
  const levels = ['low', 'moderate', 'high', 'critical'] as const;
  return (
    <ul className="flex flex-wrap items-center gap-3">
      {levels.map((level) => (
        <li key={level} className="flex items-center gap-1.5 text-xs text-slate">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: DENSITY_COLORS[level] }}
            aria-hidden
          />
          {t(`density.${level}`)}
        </li>
      ))}
    </ul>
  );
}

function ZoneCard({ zone, onOpen }: { zone: Zone; onOpen: () => void }) {
  const { t } = useTranslation();
  const localised = useLocalisedField();

  const pct = Math.round(occupancyPct(zone) * 100);

  return (
    <button
      type="button"
      onClick={onOpen}
      className="card flex min-w-0 flex-col gap-3 p-4 text-start transition-shadow hover:shadow-lift"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="min-w-0 break-words font-display text-base font-semibold text-temple-deep [text-wrap:wrap]">{localised(zone, 'name')}</h3>
        {zone.isGateControlled && !zone.gateOpen && (
          <Badge tone="crimson">{t('crowd.gateClosed')}</Badge>
        )}
        <ArrowUpRight className="h-4 w-4 shrink-0 text-temple-gold-700" aria-hidden />
      </div>

      <CrowdMeter level={zone.densityLevel} count={zone.currentCount} />

      <ProgressBar
        value={zone.currentCount}
        max={zone.maxCapacity}
        tone={pct > 90 ? 'crimson' : pct > 75 ? 'saffron' : 'green'}
        label={`${localised(zone, 'name')} ${pct}%`}
      />

      <dl className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <dt className="text-slate">{t('crowd.occupied')}</dt>
          <dd className="font-mono font-semibold text-maroon">{pct}%</dd>
        </div>
        <div>
          <dt className="text-slate">{t('crowd.capacity')}</dt>
          <dd className="font-mono font-semibold text-maroon">{formatNumber(zone.maxCapacity)}</dd>
        </div>
      </dl>
    </button>
  );
}

function ZoneModal({ zone, onClose }: { zone: Zone | null; onClose: () => void }) {
  const { t } = useTranslation();
  const localised = useLocalisedField();

  if (!zone) return null;

  const pct = Math.round(occupancyPct(zone) * 100);

  return (
    <Modal open onClose={onClose} title={localised(zone, 'name')} closeLabel={t('common.close')}>
      <div className="space-y-4">
        <CrowdMeter level={zone.densityLevel} count={zone.currentCount} size="lg" />
        <ProgressBar
          value={zone.currentCount}
          max={zone.maxCapacity}
          tone={pct > 90 ? 'crimson' : pct > 75 ? 'saffron' : 'green'}
        />
        <dl className="grid grid-cols-2 gap-3">
          <Stat label={t('crowd.capacity')} value={formatNumber(zone.maxCapacity)} />
          <Stat label={t('crowd.occupied')} value={`${pct}%`} />
          <Stat
            label={t('crowd.clearIn')}
            value={`${timeToClearMin(zone)} ${t('common.minutes')}`}
          />
          <Stat label={t('crowd.throughput')} value={`${zone.throughputPerMin} / ${t('common.minutes')}`} />
        </dl>
      </div>
    </Modal>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white p-3">
      <dt className="text-xs text-slate">{label}</dt>
      <dd className="font-mono text-base font-semibold text-maroon">{value}</dd>
    </div>
  );
}
