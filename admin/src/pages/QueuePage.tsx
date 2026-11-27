import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import type { ColumnDef } from '@tanstack/react-table';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Ticket, Timer, Users } from 'lucide-react';
import {
  formatNumber,
  maskPhone,
  slotLabel,
  type DarshanToken,
  type TokenStatus,
} from '@shared/index';
import { getQueueLines, getSlots, getTokenHistory, getTokens } from '@/lib/services';
import { PageTitle } from '@/components/layout';
import {
  Badge,
  Button,
  CHART,
  DataTable,
  LiveDot,
  Panel,
  ProgressBar,
  StatCard,
} from '@/components/ui';
import { cn } from '@/lib/cn';

const STATUS_TONE: Record<TokenStatus, 'green' | 'gold' | 'crimson' | 'neutral' | 'blue'> = {
  booked: 'gold',
  'checked-in': 'blue',
  completed: 'green',
  expired: 'neutral',
  cancelled: 'crimson',
};

export default function QueuePage() {
  const tokens = useMemo(() => getTokens(), []);
  const slots = useMemo(() => getSlots(), []);
  const history = useMemo(() => getTokenHistory(14), []);
  const lines = useMemo(() => getQueueLines(), []);

  const redeemed = tokens.filter(
    (t) => t.status === 'completed' || t.status === 'checked-in',
  ).length;
  const cancelled = tokens.filter((t) => t.status === 'cancelled').length;
  const totalDevotees = tokens.reduce((sum, t) => sum + t.devotee.count, 0);
  const totalWaiting = lines.reduce((sum, l) => sum + l.waiting, 0);

  const columns = useMemo<ColumnDef<DarshanToken, unknown>[]>(
    () => [
      {
        header: 'Token',
        accessorKey: 'tokenNumber',
        cell: ({ row }) => (
          <span className="font-mono text-2xs text-temple-gold">{row.original.tokenNumber}</span>
        ),
      },
      {
        header: 'Devotee',
        id: 'devotee',
        accessorFn: (row) => row.devotee.name,
        cell: ({ row }) => (
          <div>
            <p className="text-2xs text-ink">{row.original.devotee.name}</p>
            <p className="font-mono text-2xs text-slate">{maskPhone(row.original.devotee.phone)}</p>
          </div>
        ),
      },
      {
        header: 'Pax',
        id: 'count',
        accessorFn: (row) => row.devotee.count,
        cell: ({ row }) => (
          <span className="font-mono text-2xs text-ink">{row.original.devotee.count}</span>
        ),
      },
      { header: 'Slot', accessorKey: 'slotTime' },
      {
        header: 'Priority',
        accessorKey: 'priority',
        cell: ({ row }) => (
          <Badge tone={row.original.priority === 'regular' ? 'neutral' : 'gold'}>
            {row.original.priority}
          </Badge>
        ),
      },
      {
        header: 'Status',
        accessorKey: 'status',
        cell: ({ row }) => (
          <Badge tone={STATUS_TONE[row.original.status]}>{row.original.status}</Badge>
        ),
      },
      {
        header: 'Booked',
        accessorKey: 'bookedAt',
        cell: ({ row }) => (
          <span className="font-mono text-2xs text-slate">
            {row.original.bookedAt.toLocaleString('en-IN', {
              day: '2-digit',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        ),
      },
    ],
    [],
  );

  return (
    <>
      <PageTitle
        title="Queue & Tokens"
        subtitle="Token issuance, slot utilisation and live queue throughput"
        action={
          <>
            <LiveDot />
            <Link to="/queue/slots">
              <Button variant="outline">Manage slots</Button>
            </Link>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Tokens issued today"
          value={formatNumber(tokens.length)}
          icon={<Ticket className="h-4 w-4" />}
          footer={<span className="text-2xs text-slate">{formatNumber(totalDevotees)} devotees</span>}
        />
        <StatCard
          label="Redeemed"
          value={formatNumber(redeemed)}
          tone="green"
          footer={
            <span className="text-2xs text-slate">
              {Math.round((redeemed / Math.max(1, tokens.length)) * 100)}% of issued
            </span>
          }
        />
        <StatCard
          label="In queue now"
          value={formatNumber(totalWaiting)}
          icon={<Users className="h-4 w-4" />}
          tone="gold"
        />
        <StatCard
          label="Cancelled"
          value={cancelled}
          tone={cancelled > tokens.length * 0.1 ? 'saffron' : 'neutral'}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Issued vs redeemed — last 14 days">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={history} margin={{ top: 4, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 9, fill: CHART.axis }}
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

        <Panel title="Live queue monitor" action={<LiveDot />}>
          <ul className="space-y-3">
            {lines.map((line) => (
              <li key={line.id} className="rounded-md border border-admin-border bg-admin-navy/50 p-3">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="text-xs text-ink">{line.name}</span>
                  <span className="font-mono text-sm font-semibold text-temple-gold">
                    {formatNumber(line.waiting)}
                  </span>
                </div>
                <ProgressBar
                  value={line.waiting}
                  max={Math.max(120, totalWaiting)}
                  tone={line.avgWaitMin > 40 ? 'crimson' : line.avgWaitMin > 20 ? 'saffron' : 'green'}
                  label={`${line.name} queue`}
                />
                <div className="mt-1.5 flex items-center justify-between font-mono text-2xs text-slate">
                  <span className="flex items-center gap-1">
                    <Timer className="h-3 w-3" aria-hidden />~{line.avgWaitMin} min wait
                  </span>
                  <span>{formatNumber(line.throughputPerHour)}/hr</span>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      {/* Slot utilisation heatmap */}
      <Panel className="mt-4" title="Slot utilisation — today" bodyClassName="p-3">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {slots.map((slot) => {
            const pct = Math.round((slot.bookedCount / slot.maxCapacity) * 100);
            return (
              <div
                key={slot.id}
                className={cn(
                  'rounded-md border p-2.5',
                  pct >= 95
                    ? 'border-temple-crimson/40 bg-temple-crimson/10'
                    : pct >= 80
                      ? 'border-temple-saffron/40 bg-temple-saffron/10'
                      : pct >= 50
                        ? 'border-temple-gold/40 bg-temple-gold/10'
                        : 'border-admin-border bg-admin-navy/50',
                )}
              >
                <p className="font-mono text-2xs text-ink">{slotLabel(slot)}</p>
                {slot.specialLabel && (
                  <Badge tone="gold" className="my-1">
                    {slot.specialLabel}
                  </Badge>
                )}
                <p className="mt-1 font-mono text-sm font-semibold text-ink">{pct}%</p>
                <p className="font-mono text-2xs text-slate">
                  {slot.bookedCount}/{slot.maxCapacity}
                </p>
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel className="mt-4" title="Token scan log">
        <DataTable
          data={tokens}
          columns={columns}
          searchPlaceholder="Search by token, name or phone"
          exportName="darshan-tokens"
          pageSize={15}
        />
      </Panel>
    </>
  );
}
