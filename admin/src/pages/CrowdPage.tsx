import { Ledger, Tabs } from '@/components/Portal';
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
  Clock,
  DoorOpen,
  Gauge,
  MapPin,
  RefreshCw,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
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
  Modal,
  Panel,
  ProgressBar,
  Toggle,
} from '@/components/ui';
import './CrowdPage.css';
import { TempleZoneMap, heatColors } from '@/components/crowd/TempleZoneMap';
import { cn } from '@/lib/cn';

export default function CrowdPage() {
  const { snapshot, trend } = useLiveCrowd();
  const max = snapshot.zones.reduce((n, z) => n + z.maxCapacity, 0);
  const capacity = Math.round((snapshot.totalCount * 100) / max);
  const waiting = snapshot.zones.find((z) => z.id === 'queue-corridor')?.currentCount ?? 0;
  const present = snapshot.totalCount - waiting;
  const [full, expand] = useState(false);
  const [filter, pick] = useState(0);
  const [query, search] = useState('');
  const [balanced, balance] = useState(false);
  const filtered = snapshot.zones.filter(
    (z) =>
      z.name.toLowerCase().includes(query.toLowerCase()) &&
      (!filter || { critical: 1, high: 1, moderate: 2, low: 3 }[z.densityLevel] === filter),
  );

  const setGate = useCrowdStore((s) => s.setGate);
  const setThresholds = useCrowdStore((s) => s.setThresholds);
  const lockdown = useCrowdStore((s) => s.lockdown);

  const [selected, setSelected] = useState<Zone | null>(null);
  const [thresholdZone, setThresholdZone] = useState<Zone | null>(null);

  const curve = useMemo(() => getDailyCurve(), []);
  const tokens = useMemo(() => getTokens(), []);

  const bookedNextHour = useMemo(() => {
    const nextHour = new Date().getHours() + 1;
    return tokens
      .filter((t) => t.status === 'booked' && Number(t.slotTime.slice(0, 2)) === nextHour % 12)
      .reduce((sum, t) => sum + t.devotee.count, 0);
  }, [tokens]);

  const prediction = useMemo(() => getPrediction(new Date(), bookedNextHour), [bookedNextHour]);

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
    <div className="heat-page">
      <PageTitle
        title="Temple heatmap"
        subtitle="Crowd density and movement across the temple."
        action={
          <button
            className="action"
            title="Refresh sensor baseline"
            aria-label="Refresh sensor baseline"
            onClick={() => {
              useCrowdStore.getState().refresh();
              toast.success('Sensor baseline refreshed');
            }}
          >
            <RefreshCw size={15} />
          </button>
        }
      />

      <div className="heat-stats panel">
        <Summary icon={Users} label="On premises" value={snapshot.totalCount} note={capacity + '% occupied'} />
        <Summary icon={MapPin} label="Inside temple" value={present} note={'Excludes queue · ' + trend} />
        <Summary icon={Clock} label="In queue" value={waiting} note={snapshot.estimatedWaitMin + ' min wait'} />
        <Summary icon={Gauge} label="Total capacity" value={max} note={formatNumber(max - snapshot.totalCount) + ' available'} />
      </div>
      <div className="heat-grid">
        <button
          type="button"
          className="heat-photo"
          aria-label="Expand temple photo"
          onClick={() => expand(true)}
        >
          <TempleZoneMap />
        </button>
        <aside className="heat-side">
          <section className="panel">
            <header><DoorOpen size={17}/><h2>Gate controls</h2>
              <span>{gateZones.filter(z => z.gateOpen).length} of {gateZones.length} open</span>
            </header>
            {gateZones.map(zone => {
              const pct = Math.round(occupancyPct(zone) * 100);
              return (
                <div key={zone.id} className="heat-gate">
                  <div>
                    <strong>{zone.name}</strong>
                    <p>{zone.currentCount} / {zone.maxCapacity} <span>{pct}%</span></p>
                    <div><div style={{ width: Math.min(pct,100) + '%', background: heatColors[zone.densityLevel] }}/></div>
                  </div>
                  <button disabled={lockdown} onClick={() => toggleGate(zone)}
                    aria-label={(zone.gateOpen ? 'Hold entry at ' : 'Resume entry at ') + zone.name}
                    className={zone.gateOpen ? '' : 'held'}>
                    {zone.gateOpen ? 'Open' : 'Held'}
                  </button>
                </div>
              );
            })}
          </section>
          <section className="panel">
            <header><TrendingUp size={17}/><h2>Crowd forecast</h2></header>
            <dl>
              <Forecast label="Next hour" value={formatNumber(prediction.nextHour)} note={bookedNextHour + ' booked tokens'} />
              <Forecast label="Tomorrow" value={formatNumber(prediction.nextDay)} note={prediction.confidence + '% confidence'} />
            </dl>
            <p>Estimates include bookings, daily patterns and festival dates.</p>
          </section>
        </aside>
      </div>

      <Modal open={full} title="Temple photo" size="lg" onClose={() => expand(false)}>
        <TempleZoneMap />
      </Modal>
      <div className="board mt-4">
        <section className="box">
          <div className="row flex-wrap">
            <h2>Zone breakdown</h2>
            <button
              className="action solid"
              disabled={balanced || lockdown}
              onClick={() => {
                gateZones
                  .filter((z) => !z.gateOpen && occupancyPct(z) < 0.7)
                  .forEach((z) => setGate(z.id, true));
                balance(true);
                toast.success('Demo balancing protocol applied');
              }}
            >
              {balanced ? 'Balancing applied' : 'Balance crowd'}
            </button>
          </div>
          <input
            aria-label="Search zones" placeholder="Search zones…"
            value={query}
            onChange={(e) => search(e.target.value)}
            className="mt-4"
          />
          <Tabs
            items={['All Zones', 'High & critical', 'Moderate', 'Low']}
            active={filter}
            select={pick}
          />
          <Ledger
            title={filtered.length + ' zones'}
            headers={[
              'Zone / Landmark',
              'Capacity',
              'Current Devotees',
              '% Full',
              'Status',
              'Est. Wait',
              'Actions',
            ]}
            rows={filtered.map((z) => [
              z.name,
              z.maxCapacity,
              z.currentCount,
              Math.round(100 * occupancyPct(z)) + '%',
              z.densityLevel,
              timeToClearMin(z) + ' mins',
              <button className="action" onClick={() => setSelected(z)}>
                View zone
              </button>,
            ])}
          />
        </section>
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
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fill: CHART.axis }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis tick={{ fontSize: 10, fill: CHART.axis }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={CHART.tooltip} />
              <ReferenceLine
                x={nowHour}
                stroke={CHART.crimson}
                strokeDasharray="4 4"
                label={{ value: 'now', fill: CHART.crimson, fontSize: 10 }}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke={CHART.gold}
                strokeWidth={2}
                fill="url(#crowdTrend)"
                name="On premises"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      {/* Zone drawer */}
      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name ?? ''}
      >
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
    </div>
  );
}

function Summary({icon: Icon, label, value, note}: {icon: typeof Users; label: string; value: number; note: string}) {
  return <div><Icon size={18}/><div><p>{label}</p><strong>{formatNumber(value)}</strong><small>{note}</small></div></div>;
}

function Forecast({ label, value, note }: { label: string; value: string; note: string }) {
  return <div><dt>{label}</dt><dd>{value}</dd><dd>{note}</dd></div>;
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
          <Button variant={zone.gateOpen ? 'danger' : 'primary'} fullWidth onClick={onToggleGate}>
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
