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
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Car,
  Clock,
  Info,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  DENSITY_COLORS,
  PARKING_CONFIG,
  TEMPLE,
  densityRank,
  formatNumber,
  occupancyPct,
  timeToClearMin,
  type Zone,
} from '@shared/index';
import { getBestTimes, getDailyCurve, getParkingSummary } from '@/lib/services';
import { useLiveCrowd, useLocalisedField } from '@/hooks';
import { Badge, Modal, ProgressBar } from '@/components/ui';
import { CrowdMeter, TrendArrow } from '@/components/common';
import { TempleLayoutMap } from '@/components/temple/TempleLayoutMap';
import { TEMPLE_ASSETS } from '@/components/temple/TempleHero';
import { dateLocale } from '@/i18n';
import { cn } from '@/lib/cn';

type ZoneFilter = 'all' | 'low' | 'busy';

export default function CrowdPage() {
  const { t } = useTranslation();
  const localised = useLocalisedField();

  const { snapshot, trend } = useLiveCrowd();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoneFilter, setZoneFilter] = useState<ZoneFilter>('all');
  const selected = snapshot.zones.find((zone) => zone.id === selectedId) ?? null;
  const closeZone = useCallback(() => setSelectedId(null), []);

  const curve = useMemo(() => getDailyCurve(), []);
  const bestTimes = useMemo(() => getBestTimes(), []);
  const parking = useMemo(() => getParkingSummary(snapshot.takenAt), [snapshot.takenAt]);

  const visibleZones = useMemo(() => {
    if (zoneFilter === 'low') {
      return snapshot.zones.filter((z) => densityRank(z.densityLevel) <= 1);
    }
    if (zoneFilter === 'busy') {
      return snapshot.zones.filter((z) => densityRank(z.densityLevel) >= 2);
    }
    return snapshot.zones;
  }, [snapshot.zones, zoneFilter]);

  const isBusy = densityRank(snapshot.overallDensity) >= 2;
  const updated = new Intl.DateTimeFormat(dateLocale, {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    timeZone: 'Asia/Kolkata',
    timeZoneName: 'short',
  }).format(snapshot.takenAt);

  return (
    <div className="bg-[#FAF6F0] pb-14 pt-6 sm:pt-8">
      <div className="container-page space-y-7">
        {/* ---------------------------------- Hero Crowd Intelligence Banner */}
        <section className="relative overflow-hidden rounded-3xl border border-[#D99628]/35 bg-[#0B2F25] p-6 text-white shadow-[0_18px_42px_-18px_rgba(11,47,37,0.55)] sm:p-8">
          <img
            src={`${TEMPLE_ASSETS}hero-temple.png`}
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-[center_30%] opacity-35"
          />
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 18% 20%, rgba(240,190,96,0.22), transparent 55%), linear-gradient(95deg, rgba(9,38,30,0.92) 0%, rgba(11,47,37,0.72) 60%, rgba(9,38,30,0.88) 100%)',
            }}
          />

          <div className="relative z-10 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                    LIVE · {updated}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#F0BE60]">
                    <MapPin className="h-3 w-3" aria-hidden />
                    {localised(TEMPLE, 'name')}
                  </span>
                </div>

                <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {t('crowd.title')}
                </h1>
                <p className="mt-1.5 text-sm leading-relaxed text-white/80">
                  {t('landing.simulated')}
                </p>
              </div>

              <Link
                to="/darshan"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D99628] to-[#C48437] px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-black/25 transition-all hover:brightness-110"
              >
                {t('hub.land.bookDarshan')}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>

            {/* 3 Frosted Glass Headline Cards */}
            <div className="grid gap-3.5 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#E8E2D5] bg-white/95 p-4 text-[#0B2F25] shadow-md backdrop-blur-md">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#756E65]">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-[#C48437]" aria-hidden />
                    {t('crowd.totalInside')}
                  </span>
                  <TrendArrow trend={trend} />
                </div>
                <p
                  className="num mt-2 text-3xl font-extrabold text-[#0B2F25]"
                  data-crowd-total={snapshot.totalCount}
                >
                  {formatNumber(snapshot.totalCount)}
                </p>
              </div>

              <div className="rounded-2xl border border-[#E8E2D5] bg-white/95 p-4 text-[#0B2F25] shadow-md backdrop-blur-md">
                <p className="mb-2 text-xs font-semibold text-[#756E65]">{t('crowd.overall')}</p>
                <CrowdMeter level={snapshot.overallDensity} showCount={false} size="lg" />
              </div>

              <div className="rounded-2xl border border-[#E8E2D5] bg-white/95 p-4 text-[#0B2F25] shadow-md backdrop-blur-md">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#756E65]">
                  <Clock className="h-4 w-4 text-[#C48437]" aria-hidden />
                  {t('crowd.waitTime')}
                </div>
                <p className="num mt-2 text-3xl font-extrabold text-[#0B2F25]">
                  ~{snapshot.estimatedWaitMin}
                  <span className="ml-1.5 text-sm font-semibold text-[#756E65]">
                    {t('common.minutes')}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* -------------------------------------------- Advisory Strip */}
        <div
          className={cn(
            'flex items-start gap-3 rounded-2xl border px-5 py-4 shadow-xs transition-colors',
            isBusy
              ? 'border-[#F8D4D1] bg-[#FDECEA] text-[#97322c]'
              : 'border-[#CFE7DA] bg-[#E9F4EE] text-[#20553e]',
          )}
          role="status"
        >
          {isBusy ? (
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
          ) : (
            <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
          )}
          <div>
            <p className="text-sm font-bold">{t('crowd.advisory')}</p>
            <p className="mt-0.5 text-sm">{isBusy ? t('crowd.advisoryHigh') : t('crowd.advisoryLow')}</p>
          </div>
        </div>

        {/* -------------------------------------------- Temple Map Card */}
        <section
          className="rounded-3xl border border-[#E8E2D5] bg-white p-5 shadow-xs sm:p-6"
          aria-labelledby="crowd-layout-heading"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                id="crowd-layout-heading"
                className="font-display text-xl font-bold text-[#0B2F25] sm:text-2xl"
              >
                {t('crowd.mapTitle')}
              </h2>
              <p className="mt-0.5 text-xs text-[#756E65]">{t('crowd.mapHint')}</p>
            </div>
            <Legend />
          </div>
          <TempleLayoutMap />
        </section>

        {/* -------------------------------------------- Live Zone Cards */}
        <section className="space-y-4" aria-labelledby="crowd-zones-heading">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                id="crowd-zones-heading"
                className="font-display text-xl font-bold text-[#0B2F25]"
              >
                {t('crowd.zonesTitle')}
              </h2>
              <p className="mt-0.5 text-xs text-[#756E65]">
                Tap any zone to view throughput and estimated queue clearing time.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: `All (${snapshot.zones.length})` },
                  { id: 'low', label: 'Quiet & Smooth' },
                  { id: 'busy', label: 'Busy Zones' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setZoneFilter(tab.id)}
                  className={cn(
                    'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
                    zoneFilter === tab.id
                      ? 'bg-[#0B2F25] text-white shadow-xs'
                      : 'border border-[#E8E2D5] bg-white text-[#756E65] hover:border-[#C48437] hover:text-[#0B2F25]',
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleZones.map((zone) => (
              <ZoneCard key={zone.id} zone={zone} onOpen={() => setSelectedId(zone.id)} />
            ))}
          </div>
        </section>

        {/* -------------------------------------------- Hourly Curve + Parking */}
        <section className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-3xl border border-[#E8E2D5] bg-white p-5 shadow-xs sm:p-6 lg:col-span-2">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0B2F25]">
                  {t('crowd.bestTimeTitle')}
                </h2>
                <p className="mt-0.5 text-xs text-[#756E65]">{t('crowd.bestTimeSubtitle')}</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF8EB] px-3 py-1 text-[11px] font-bold text-[#C48437]">
                <Sparkles className="h-3 w-3" aria-hidden />
                Recommended Windows
              </span>
            </div>

            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={curve} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="crowdFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#D99628" stopOpacity={0.55} />
                      <stop offset="100%" stopColor="#D99628" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(11,47,37,0.08)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: '#756E65' }}
                    tickLine={false}
                    axisLine={false}
                    interval={1}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#756E65' }} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: '1px solid #E8E2D5',
                      boxShadow: '0 8px 24px rgba(11,47,37,0.1)',
                      fontSize: 12,
                      backgroundColor: '#FFFDF9',
                    }}
                    formatter={(value: number) => [formatNumber(value), t('common.people')]}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#C48437"
                    strokeWidth={2.5}
                    fill="url(#crowdFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {bestTimes.map((slot) => (
                <Badge key={slot.label} tone="green">
                  {slot.label}
                </Badge>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-[#E8E2D5] bg-white p-5 shadow-xs sm:p-6">
            <div>
              <div className="mb-4 flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#0B2F25] text-[#F0BE60]">
                  <Car className="h-4 w-4" aria-hidden />
                </span>
                <h2 className="font-display text-lg font-bold text-[#0B2F25]">
                  {t('crowd.parkingTitle')}
                </h2>
              </div>

              <ul className="space-y-4">
                {parking.map((zone) => (
                  <li
                    key={zone.zone}
                    className="space-y-1.5 rounded-2xl border border-[#E8E2D5]/70 bg-[#FAF6F0]/60 p-3"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-bold text-[#0B2F25]">
                        {PARKING_CONFIG[zone.zone].label}
                      </span>
                      <span className="num text-xs font-bold text-[#165B43]">
                        {zone.available} {t('crowd.slotsFree')}
                      </span>
                    </div>
                    <ProgressBar
                      value={zone.occupied}
                      max={zone.total}
                      tone={
                        zone.occupancyPct > 90
                          ? 'crimson'
                          : zone.occupancyPct > 70
                            ? 'saffron'
                            : 'green'
                      }
                      label={`${PARKING_CONFIG[zone.zone].label} ${zone.occupancyPct}% ${t('crowd.occupied')}`}
                    />
                    <p className="text-[11px] text-[#756E65]">
                      {zone.occupied} / {zone.total} {t('crowd.occupied')}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              to="/contact"
              className="mt-5 inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E8E2D5] bg-[#FAF6F0] px-4 py-2 text-xs font-bold text-[#0B2F25] transition-colors hover:border-[#C48437] hover:bg-white"
            >
              {t('contact.directionsTitle')}
              <ArrowRight className="h-3.5 w-3.5 text-[#C48437]" aria-hidden />
            </Link>
          </div>
        </section>
      </div>

      <ZoneModal zone={selected} onClose={closeZone} />
    </div>
  );
}

/* ---------------------------------------------------------------- Pieces */

function Legend() {
  const { t } = useTranslation();
  const levels = ['low', 'moderate', 'high', 'critical'] as const;
  return (
    <ul className="flex flex-wrap items-center gap-3">
      {levels.map((level) => (
        <li key={level} className="flex items-center gap-1.5 text-xs font-medium text-[#756E65]">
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
  const clearMin = timeToClearMin(zone);

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex min-w-0 flex-col gap-3 rounded-2xl border border-[#E8E2D5] bg-white p-4.5 p-5 text-start shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#C48437] hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="min-w-0 break-words font-display text-base font-bold text-[#0B2F25] [text-wrap:wrap]">
          {localised(zone, 'name')}
        </h3>
        <div className="flex shrink-0 items-center gap-1.5">
          {zone.isGateControlled && (
            <Badge tone={zone.gateOpen ? 'green' : 'crimson'}>
              {zone.gateOpen ? 'Open' : t('crowd.gateClosed')}
            </Badge>
          )}
          <span className="grid h-7 w-7 place-items-center rounded-full bg-[#FAF6F0] text-[#C48437] transition-colors group-hover:bg-[#0B2F25] group-hover:text-white">
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </span>
        </div>
      </div>

      <CrowdMeter level={zone.densityLevel} count={zone.currentCount} />

      <ProgressBar
        value={zone.currentCount}
        max={zone.maxCapacity}
        tone={pct > 90 ? 'crimson' : pct > 75 ? 'saffron' : 'green'}
        label={`${localised(zone, 'name')} ${pct}%`}
      />

      <dl className="grid grid-cols-3 gap-2 border-t border-[#E8E2D5]/70 pt-3 text-xs">
        <div>
          <dt className="text-[11px] text-[#756E65]">{t('crowd.occupied')}</dt>
          <dd className="num font-bold text-[#0B2F25]">{pct}%</dd>
        </div>
        <div>
          <dt className="text-[11px] text-[#756E65]">{t('crowd.capacity')}</dt>
          <dd className="num font-bold text-[#0B2F25]">{formatNumber(zone.maxCapacity)}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-[#756E65]">{t('crowd.clearIn')}</dt>
          <dd className="num font-bold text-[#C48437]">~{clearMin}m</dd>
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
          <Stat
            label={t('crowd.throughput')}
            value={`${zone.throughputPerMin} / ${t('common.minutes')}`}
          />
        </dl>
        <div className="flex items-center gap-2 rounded-xl bg-[#FAF6F0] p-3 text-xs text-[#756E65]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#0B2F25]" aria-hidden />
          <span>{t('landing.simulated')}</span>
        </div>
      </div>
    </Modal>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[#E8E2D5] bg-[#FAF6F0]/60 p-3">
      <dt className="text-xs text-[#756E65]">{label}</dt>
      <dd className="num mt-0.5 text-base font-bold text-[#0B2F25]">{value}</dd>
    </div>
  );
}
