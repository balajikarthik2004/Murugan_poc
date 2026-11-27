import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Camera,
  CircleDollarSign,
  ParkingSquare,
  Ticket,
  TriangleAlert,
  UsersRound,
  UtensilsCrossed,
} from 'lucide-react';
import {
  DENSITY_COLORS,
  formatINRCompact,
  formatNumber,
  occupancyPct,
} from '@shared/index';
import {
  getActiveAlerts,
  getAnnadanamToday,
  getCommandCenterStats,
  getDailyCurve,
  getDonationsToday,
  getParkingSummary,
  getTokenHistory,
  getTokens,
  getTotalRevenue,
} from '@/lib/services';
import { useCrowdStore } from '@/store/crowdStore';
import { useLiveCrowd } from '@/hooks';
import { PageTitle } from '@/components/layout';
import { Badge, Button, CHART, LiveDot, Panel, ProgressBar, StatCard } from '@/components/ui';
import { cn } from '@/lib/cn';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { snapshot, trend } = useLiveCrowd();
  const liveAlerts = useCrowdStore((s) => s.liveAlerts);

  const stats = useMemo(() => getCommandCenterStats(), []);
  const curve = useMemo(() => getDailyCurve(), []);
  const tokenSeries = useMemo(() => getTokenHistory(7), []);
  const tokens = useMemo(() => getTokens(), []);
  const parking = useMemo(() => getParkingSummary(snapshot.takenAt), [snapshot.takenAt]);
  const donationsToday = useMemo(() => getDonationsToday(), []);
  const annadanam = useMemo(() => getAnnadanamToday(), []);
  const seededAlerts = useMemo(() => getActiveAlerts(), []);

  const todayRevenue = donationsToday.reduce((sum, d) => sum + d.amount, 0);
  const redeemed = tokens.filter(
    (t) => t.status === 'completed' || t.status === 'checked-in',
  ).length;
  const parkingTotal = parking.reduce((sum, z) => sum + z.total, 0);
  const parkingOccupied = parking.reduce((sum, z) => sum + z.occupied, 0);

  const alertFeed = [...liveAlerts, ...seededAlerts].slice(0, 10);

  return (
    <>
      <PageTitle
        title="Command Centre"
        subtitle={`Live operations · ${snapshot.takenAt.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}`}
        action={<LiveDot />}
      />

      {/* Stat cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Live crowd"
          value={formatNumber(snapshot.totalCount)}
          icon={<UsersRound className="h-4 w-4" />}
          tone={snapshot.overallDensity === 'critical' ? 'crimson' : 'neutral'}
          delta={{
            value: trend === 'rising' ? 'Rising' : trend === 'falling' ? 'Easing' : 'Steady',
            direction: trend === 'rising' ? 'up' : trend === 'falling' ? 'down' : 'flat',
          }}
          onClick={() => navigate('/crowd')}
        />
        <StatCard
          label="Tokens today"
          value={formatNumber(tokens.length)}
          icon={<Ticket className="h-4 w-4" />}
          footer={
            <span className="text-2xs text-slate">
              {redeemed} redeemed · {Math.round((redeemed / Math.max(1, tokens.length)) * 100)}%
            </span>
          }
          onClick={() => navigate('/queue')}
        />
        <StatCard
          label="Revenue today"
          value={formatINRCompact(todayRevenue)}
          icon={<CircleDollarSign className="h-4 w-4" />}
          tone="green"
          footer={
            <span className="text-2xs text-slate">
              {formatINRCompact(getTotalRevenue())} lifetime
            </span>
          }
          onClick={() => navigate('/donations')}
        />
        <StatCard
          label="Cameras"
          value={`${stats.camerasOnline}/${stats.camerasTotal}`}
          icon={<Camera className="h-4 w-4" />}
          tone={stats.camerasOnline < stats.camerasTotal ? 'saffron' : 'green'}
          onClick={() => navigate('/cctv')}
        />
        <StatCard
          label="Parking"
          value={`${Math.round((parkingOccupied / parkingTotal) * 100)}%`}
          icon={<ParkingSquare className="h-4 w-4" />}
          footer={
            <span className="text-2xs text-slate">
              {formatNumber(parkingTotal - parkingOccupied)} free
            </span>
          }
          onClick={() => navigate('/parking')}
        />
        <StatCard
          label="Open alerts"
          value={alertFeed.filter((a) => !a.resolvedAt).length}
          icon={<TriangleAlert className="h-4 w-4" />}
          tone={alertFeed.some((a) => a.level === 'red' && !a.resolvedAt) ? 'crimson' : 'gold'}
          footer={
            <span className="text-2xs text-slate">{stats.openIncidents} open incidents</span>
          }
          onClick={() => navigate('/crowd/alerts')}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        {/* Crowd trend */}
        <Panel
          className="xl:col-span-2"
          title="Footfall through the day"
          action={<LiveDot label="Simulated" tone="gold" />}
        >
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={curve} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="dashCrowd" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={CHART.gold} stopOpacity={0.5} />
                    <stop offset="100%" stopColor={CHART.gold} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 10, fill: CHART.axis }}
                  tickLine={false}
                  axisLine={false}
                  interval={1}
                />
                <YAxis tick={{ fontSize: 10, fill: CHART.axis }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={CHART.tooltip} />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={CHART.gold}
                  strokeWidth={2}
                  fill="url(#dashCrowd)"
                  name="On premises"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        {/* Alerts feed */}
        <Panel
          title="Alerts feed"
          action={
            <Link to="/crowd/alerts" className="text-2xs text-temple-gold hover:underline">
              View all
            </Link>
          }
          bodyClassName="p-0"
        >
          <ul className="max-h-60 divide-y divide-admin-border/60 overflow-y-auto">
            {alertFeed.length === 0 && (
              <li className="px-4 py-8 text-center text-xs text-slate">No alerts right now</li>
            )}
            {alertFeed.map((alert) => (
              <li key={alert.id} className="flex items-start gap-2.5 px-4 py-2.5">
                <span
                  className={cn(
                    'mt-1 h-2 w-2 shrink-0 rounded-full',
                    alert.level === 'red'
                      ? 'bg-temple-crimson'
                      : alert.level === 'orange'
                        ? 'bg-temple-saffron'
                        : 'bg-temple-gold',
                  )}
                  aria-hidden
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs text-ink">{alert.zoneName}</p>
                  <p className="text-2xs text-slate">{alert.message}</p>
                  <p className="mt-0.5 font-mono text-2xs text-slate/70">
                    {alert.triggeredAt.toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}{' '}
                    · {alert.occupancyPct}%
                  </p>
                </div>
                {alert.resolvedAt ? (
                  <Badge tone="green">Resolved</Badge>
                ) : (
                  <Badge tone={alert.level === 'red' ? 'crimson' : 'saffron'}>Open</Badge>
                )}
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        {/* Zones */}
        <Panel title="Zone density" className="xl:col-span-2" bodyClassName="p-0">
          <ul className="divide-y divide-admin-border/60">
            {snapshot.zones.map((zone) => {
              const pct = Math.round(occupancyPct(zone) * 100);
              return (
                <li key={zone.id} className="flex items-center gap-3 px-4 py-2.5">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: DENSITY_COLORS[zone.densityLevel] }}
                    aria-hidden
                  />
                  <span className="w-40 shrink-0 truncate text-xs text-ink">{zone.name}</span>
                  <ProgressBar
                    value={zone.currentCount}
                    max={zone.maxCapacity}
                    tone={pct > 90 ? 'crimson' : pct > 75 ? 'saffron' : 'green'}
                    className="flex-1"
                    label={`${zone.name} ${pct}%`}
                  />
                  <span className="w-20 shrink-0 text-right font-mono text-xs tabular text-ink-soft">
                    {formatNumber(zone.currentCount)}
                  </span>
                  <span className="w-10 shrink-0 text-right font-mono text-xs tabular text-ink">
                    {pct}%
                  </span>
                  {!zone.gateOpen && <Badge tone="crimson">Gate held</Badge>}
                </li>
              );
            })}
          </ul>
        </Panel>

        {/* Tokens issued vs redeemed */}
        <Panel title="Tokens — issued vs redeemed">
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={tokenSeries} margin={{ top: 4, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 10, fill: CHART.axis }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis tick={{ fontSize: 10, fill: CHART.axis }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={CHART.tooltip} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Bar dataKey="value" fill={CHART.gold} name="Issued" radius={[2, 2, 0, 0]} />
                <Bar dataKey="secondary" fill={CHART.green} name="Redeemed" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      {/* Quick actions */}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Annadanam today">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="stat-value">{formatNumber(annadanam.servedMeals)}</p>
              <p className="text-2xs text-slate">
                of {formatNumber(annadanam.plannedMeals)} planned · {annadanam.volunteers} volunteers
              </p>
            </div>
            <UtensilsCrossed className="h-8 w-8 text-temple-green/50" aria-hidden />
          </div>
          <ProgressBar
            value={annadanam.servedMeals}
            max={annadanam.plannedMeals}
            tone="green"
            className="mt-3"
            label="Meals served"
          />
          <p className="mt-2 text-2xs text-slate">
            Sponsor: {annadanam.sponsorName ?? 'Open for sponsorship'}
          </p>
        </Panel>

        <Panel title="Quick actions">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <Button variant="outline" onClick={() => navigate('/crowd')}>
              Crowd map
            </Button>
            <Button variant="outline" onClick={() => navigate('/cctv')}>
              Camera grid
            </Button>
            <Button variant="outline" onClick={() => navigate('/crowd/incidents')}>
              Log incident
            </Button>
            <Button variant="outline" onClick={() => navigate('/queue/slots')}>
              Edit slots
            </Button>
            <Button variant="outline" onClick={() => navigate('/notifications')}>
              Send notice
            </Button>
            <Button variant="outline" onClick={() => navigate('/reports')}>
              Build report
            </Button>
          </div>
        </Panel>
      </div>
    </>
  );
}
