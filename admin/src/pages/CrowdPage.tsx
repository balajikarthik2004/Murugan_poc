import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import {
  Activity,
  DoorClosed,
  DoorOpen,
  Gauge,
  Lock,
  Radio,
  TrendingUp,
  Unlock,
} from 'lucide-react';
import {
  DENSITY_COLORS,
  formatNumber,
  occupancyPct,
  timeToClearMin,
  type Zone,
} from '@shared/index';
import { getDailyCurve, getPrediction, getTokens } from '@/lib/services';
import { useCrowdStore } from '@/store/crowdStore';
import { useLiveCrowd } from '@/hooks';
import { PageTitle } from '@/components/layout';
import {
  Badge,
  Button,
  CHART,
  Drawer,
  LiveDot,
  Modal,
  Panel,
  ProgressBar,
  StatCard,
  Toggle,
} from '@/components/ui';
import { TempleZoneMap } from '@/components/crowd/TempleZoneMap';
import { cn } from '@/lib/cn';

export default function CrowdPage() {
  const { snapshot, trend } = useLiveCrowd();
  const setGate = useCrowdStore((s) => s.setGate);
  const setLockdown = useCrowdStore((s) => s.setLockdown);
  const setThresholds = useCrowdStore((s) => s.setThresholds);
  const lockdown = useCrowdStore((s) => s.lockdown);

  const [selected, setSelected] = useState<Zone | null>(null);
  const [showFlow, setShowFlow] = useState(true);
  const [confirmLockdown, setConfirmLockdown] = useState(false);
  const [thresholdZone, setThresholdZone] = useState<Zone | null>(null);

  const curve = useMemo(() => getDailyCurve(), []);
  const tokens = useMemo(() => getTokens(), []);

  const bookedNextHour = useMemo(() => {
    const nextHour = new Date().getHours() + 1;
    return tokens
      .filter((t) => t.status === 'booked' && Number(t.slotTime.slice(0, 2)) === nextHour % 12)
      .reduce((sum, t) => sum + t.devotee.count, 0);
  }, [tokens]);

  const prediction = useMemo(
    () => getPrediction(new Date(), bookedNextHour),
    [bookedNextHour],
  );

  const gateZones = snapshot.zones.filter((z) => z.isGateControlled);
  const nowHour = `${String(new Date().getHours()).padStart(2, '0')}:00`;

  function toggleGate(zone: Zone) {
    const next = !zone.gateOpen;
    setGate(zone.id, next);
    toast[next ? 'success' : 'warning'](
      next ? `${zone.name} — entry resumed` : `${zone.name} — entry held`,
    );
  }

  return (
    <>
      <PageTitle
        title="Crowd Management"
        subtitle="Live zone density, flow, gate control and prediction"
        action={
          <>
            <LiveDot />
            <Button
              variant={lockdown ? 'danger' : 'outline'}
              leftIcon={lockdown ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
              onClick={() => setConfirmLockdown(true)}
            >
              {lockdown ? 'Lift lockdown' : 'Emergency lockdown'}
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="On premises"
          value={formatNumber(snapshot.totalCount)}
          icon={<Activity className="h-4 w-4" />}
          delta={{
            value: trend === 'rising' ? 'Rising' : trend === 'falling' ? 'Easing' : 'Steady',
            direction: trend === 'rising' ? 'up' : trend === 'falling' ? 'down' : 'flat',
          }}
        />
        <StatCard
          label="Overall density"
          value={snapshot.overallDensity.toUpperCase()}
          icon={<Gauge className="h-4 w-4" />}
          tone={
            snapshot.overallDensity === 'critical'
              ? 'crimson'
              : snapshot.overallDensity === 'high'
                ? 'saffron'
                : 'green'
          }
        />
        <StatCard
          label="Darshan wait"
          value={snapshot.estimatedWaitMin}
          unit="min"
          icon={<TrendingUp className="h-4 w-4" />}
        />
        <StatCard
          label="Next hour forecast"
          value={formatNumber(prediction.nextHour)}
          icon={<Radio className="h-4 w-4" />}
          tone="gold"
          footer={
            <span className="text-2xs text-slate">{prediction.confidence}% confidence</span>
          }
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        {/* Map */}
        <Panel
          title="Live density map"
          action={
            <div className="flex items-center gap-3">
              <Legend />
              <label className="flex cursor-pointer items-center gap-1.5 text-2xs text-slate">
                <input
                  type="checkbox"
                  checked={showFlow}
                  onChange={() => setShowFlow((v) => !v)}
                  className="accent-temple-gold"
                />
                Flow
              </label>
            </div>
          }
          bodyClassName="p-2"
        >
          <TempleZoneMap
            zones={snapshot.zones}
            selectedId={selected?.id}
            onSelect={setSelected}
            showFlow={showFlow}
            className="aspect-[10/7] w-full"
          />
        </Panel>

        <div className="space-y-4">
          {/* Gate control */}
          <Panel title="Gate control panel">
            <ul className="space-y-2">
              {gateZones.map((zone) => (
                <li
                  key={zone.id}
                  className="flex items-center justify-between gap-3 rounded-md border border-admin-border bg-admin-navy/50 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs text-ink">{zone.name}</p>
                    <p className="font-mono text-2xs text-slate">
                      {zone.currentCount}/{zone.maxCapacity} ·{' '}
                      {Math.round(occupancyPct(zone) * 100)}%
                    </p>
                  </div>
                  <Button
                    size="xs"
                    variant={zone.gateOpen ? 'outline' : 'danger'}
                    leftIcon={
                      zone.gateOpen ? (
                        <DoorOpen className="h-3.5 w-3.5" />
                      ) : (
                        <DoorClosed className="h-3.5 w-3.5" />
                      )
                    }
                    onClick={() => toggleGate(zone)}
                  >
                    {zone.gateOpen ? 'Open' : 'Held'}
                  </Button>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-2xs text-slate">
              Holding a gate drains its zone and backs devotees up behind it — watch the upstream
              zone on the map.
            </p>
          </Panel>

          {/* Prediction */}
          <Panel title="Predictive estimation">
            <dl className="space-y-3">
              <Forecast
                label="Next hour (simultaneous)"
                value={formatNumber(prediction.nextHour)}
                note={`${bookedNextHour} booked tokens factored in`}
              />
              <Forecast
                label="Tomorrow (total footfall)"
                value={formatNumber(prediction.nextDay)}
                note={`Confidence ${prediction.confidence}%`}
              />
            </dl>
            <p className="mt-3 text-2xs text-slate">
              Blends the baseline day curve, booked tokens and the festival calendar. Confidence
              drops on festival days, where behaviour is harder to model.
            </p>
          </Panel>
        </div>
      </div>

      {/* Zone cards */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {snapshot.zones.map((zone) => {
          const pct = Math.round(occupancyPct(zone) * 100);
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => setSelected(zone)}
              className="panel p-3 text-left transition-colors hover:border-temple-gold/40"
            >
              <div className="mb-2 flex items-start justify-between gap-2">
                <span className="truncate text-xs font-medium text-ink">{zone.name}</span>
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: DENSITY_COLORS[zone.densityLevel] }}
                  aria-hidden
                />
              </div>
              <p className="stat-value" style={{ color: DENSITY_COLORS[zone.densityLevel] }}>
                {formatNumber(zone.currentCount)}
              </p>
              <ProgressBar
                value={zone.currentCount}
                max={zone.maxCapacity}
                tone={pct > 90 ? 'crimson' : pct > 75 ? 'saffron' : 'green'}
                className="mt-2"
                label={`${zone.name} ${pct}%`}
              />
              <div className="mt-2 flex items-center justify-between font-mono text-2xs text-slate">
                <span>{pct}% full</span>
                <span>clears ~{timeToClearMin(zone)}m</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Density trend */}
      <Panel title="Density trend — today" className="mt-4">
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={curve} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="crowdTrend" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={CHART.gold} stopOpacity={0.45} />
                  <stop offset="100%" stopColor={CHART.gold} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: CHART.axis }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: CHART.axis }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={CHART.tooltip} />
              <ReferenceLine x={nowHour} stroke={CHART.crimson} strokeDasharray="4 4" label={{ value: 'now', fill: CHART.crimson, fontSize: 10 }} />
              <Area type="monotone" dataKey="value" stroke={CHART.gold} strokeWidth={2} fill="url(#crowdTrend)" name="On premises" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      {/* Zone drawer */}
      <Drawer open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.name ?? ''}>
        {selected && (
          <ZoneDetail
            zone={selected}
            onToggleGate={() => toggleGate(selected)}
            onEditThresholds={() => setThresholdZone(selected)}
          />
        )}
      </Drawer>

      {/* Threshold editor */}
      <Modal
        open={Boolean(thresholdZone)}
        onClose={() => setThresholdZone(null)}
        title={`Alert thresholds — ${thresholdZone?.name ?? ''}`}
      >
        {thresholdZone && (
          <ThresholdEditor
            zone={thresholdZone}
            onSave={(thresholds) => {
              setThresholds(thresholdZone.id, thresholds);
              toast.success(`Thresholds updated for ${thresholdZone.name}`);
              setThresholdZone(null);
            }}
          />
        )}
      </Modal>

      {/* Lockdown confirm */}
      <Modal
        open={confirmLockdown}
        onClose={() => setConfirmLockdown(false)}
        title={lockdown ? 'Lift emergency lockdown' : 'Activate emergency lockdown'}
      >
        <p className="mb-4 text-xs text-slate">
          {lockdown
            ? 'This reopens every controlled gate and resumes normal entry.'
            : 'This closes every controlled gate at once and holds all entry. Use only on instruction from the security lead.'}
        </p>
        <div className="flex gap-2">
          <Button variant="ghost" fullWidth onClick={() => setConfirmLockdown(false)}>
            Cancel
          </Button>
          <Button
            variant={lockdown ? 'primary' : 'danger'}
            fullWidth
            onClick={() => {
              setLockdown(!lockdown);
              toast[lockdown ? 'success' : 'error'](
                lockdown ? 'Lockdown lifted — gates reopened' : 'LOCKDOWN ACTIVE — all gates held',
              );
              setConfirmLockdown(false);
            }}
          >
            {lockdown ? 'Lift lockdown' : 'Activate lockdown'}
          </Button>
        </div>
      </Modal>
    </>
  );
}

/* ---------------------------------------------------------------- Pieces */

function Legend() {
  const levels = ['low', 'moderate', 'high', 'critical'] as const;
  return (
    <ul className="hidden items-center gap-2.5 sm:flex">
      {levels.map((level) => (
        <li key={level} className="flex items-center gap-1 text-2xs capitalize text-slate">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: DENSITY_COLORS[level] }}
            aria-hidden
          />
          {level}
        </li>
      ))}
    </ul>
  );
}

function Forecast({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-md border border-admin-border bg-admin-navy/50 p-3">
      <dt className="text-2xs uppercase tracking-wider text-slate">{label}</dt>
      <dd className="stat-value text-temple-gold">{value}</dd>
      <p className="text-2xs text-slate">{note}</p>
    </div>
  );
}

function ZoneDetail({
  zone,
  onToggleGate,
  onEditThresholds,
}: {
  zone: Zone;
  onToggleGate: () => void;
  onEditThresholds: () => void;
}) {
  const pct = Math.round(occupancyPct(zone) * 100);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Badge
          tone={
            zone.densityLevel === 'critical'
              ? 'crimson'
              : zone.densityLevel === 'high'
                ? 'saffron'
                : zone.densityLevel === 'moderate'
                  ? 'gold'
                  : 'green'
          }
        >
          {zone.densityLevel}
        </Badge>
        {zone.isGateControlled && (
          <Badge tone={zone.gateOpen ? 'green' : 'crimson'}>
            {zone.gateOpen ? 'Gate open' : 'Gate held'}
          </Badge>
        )}
      </div>

      <ProgressBar
        value={zone.currentCount}
        max={zone.maxCapacity}
        tone={pct > 90 ? 'crimson' : pct > 75 ? 'saffron' : 'green'}
      />

      <dl className="grid grid-cols-2 gap-2">
        <Metric label="Current" value={formatNumber(zone.currentCount)} />
        <Metric label="Capacity" value={formatNumber(zone.maxCapacity)} />
        <Metric label="Occupied" value={`${pct}%`} />
        <Metric label="Clears in" value={`${timeToClearMin(zone)} min`} />
        <Metric label="Throughput" value={`${zone.throughputPerMin}/min`} />
        <Metric label="Cameras" value={zone.cameraIds.join(', ') || '—'} />
      </dl>

      <div className="rounded-md border border-admin-border bg-admin-navy/50 p-3">
        <p className="mb-2 text-2xs uppercase tracking-wider text-slate">Thresholds</p>
        <ul className="space-y-1 font-mono text-2xs">
          <li className="flex justify-between">
            <span className="text-temple-gold">Yellow</span>
            <span className="text-ink">{Math.round(zone.thresholds.yellow * 100)}%</span>
          </li>
          <li className="flex justify-between">
            <span className="text-temple-saffron">Orange</span>
            <span className="text-ink">{Math.round(zone.thresholds.orange * 100)}%</span>
          </li>
          <li className="flex justify-between">
            <span className="text-temple-crimson">Red</span>
            <span className="text-ink">{Math.round(zone.thresholds.red * 100)}%</span>
          </li>
        </ul>
      </div>

      <div className="flex flex-col gap-2">
        <Button variant="outline" fullWidth onClick={onEditThresholds}>
          Edit thresholds
        </Button>
        {zone.isGateControlled && (
          <Button
            variant={zone.gateOpen ? 'danger' : 'primary'}
            fullWidth
            onClick={onToggleGate}
          >
            {zone.gateOpen ? 'Hold entry at this gate' : 'Resume entry'}
          </Button>
        )}
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-admin-border bg-admin-navy/50 p-2.5">
      <dt className="text-2xs uppercase tracking-wider text-slate">{label}</dt>
      <dd className="font-mono text-sm font-semibold text-ink">{value}</dd>
    </div>
  );
}

function ThresholdEditor({
  zone,
  onSave,
}: {
  zone: Zone;
  onSave: (thresholds: Zone['thresholds']) => void;
}) {
  const [yellow, setYellow] = useState(Math.round(zone.thresholds.yellow * 100));
  const [orange, setOrange] = useState(Math.round(zone.thresholds.orange * 100));
  const [red, setRed] = useState(Math.round(zone.thresholds.red * 100));
  const [autoAction, setAutoAction] = useState(true);

  const valid = yellow < orange && orange < red && red <= 100;

  return (
    <div className="space-y-4">
      <Slider label="Yellow — monitor" value={yellow} onChange={setYellow} tone="gold" />
      <Slider label="Orange — divert arrivals" value={orange} onChange={setOrange} tone="saffron" />
      <Slider label="Red — hold entry" value={red} onChange={setRed} tone="crimson" />

      {!valid && (
        <p className="text-2xs text-temple-crimson">
          Thresholds must increase: yellow &lt; orange &lt; red.
        </p>
      )}

      <div className="rounded-md border border-admin-border bg-admin-navy/50 p-1">
        <Toggle
          label="Trigger automatic action on red"
          description="Announcement on the PA system and marshals dispatched"
          checked={autoAction}
          onChange={() => setAutoAction((v) => !v)}
        />
      </div>

      <Button
        variant="primary"
        fullWidth
        disabled={!valid}
        onClick={() => onSave({ yellow: yellow / 100, orange: orange / 100, red: red / 100 })}
      >
        Save thresholds
      </Button>
    </div>
  );
}

function Slider({
  label,
  value,
  onChange,
  tone,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  tone: 'gold' | 'saffron' | 'crimson';
}) {
  const accent = {
    gold: 'accent-temple-gold',
    saffron: 'accent-temple-saffron',
    crimson: 'accent-temple-crimson',
  }[tone];

  return (
    <label className="block">
      <span className="mb-1 flex items-center justify-between text-2xs uppercase tracking-wider text-slate">
        {label}
        <span className={cn('font-mono text-sm font-semibold text-ink')}>{value}%</span>
      </span>
      <input
        type="range"
        min={30}
        max={100}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={cn('w-full', accent)}
      />
    </label>
  );
}
