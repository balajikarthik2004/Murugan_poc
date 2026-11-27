import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import { FileCheck2, TrendingUp } from 'lucide-react';
import {
  formatINR,
  formatINRCompact,
  maskPhone,
  type Donation,
} from '@shared/index';
import {
  getDonations,
  getDonationsToday,
  getRevenueByMonth,
  getRevenueByType,
  getRevenueHistory,
  getTopDonors,
  getTotalRevenue,
} from '@/lib/services';
import { PageTitle } from '@/components/layout';
import {
  Badge,
  Button,
  CHART,
  DataTable,
  Drawer,
  Modal,
  Panel,
  StatCard,
  useChartPalette,
} from '@/components/ui';

export default function DonationsPage() {
  const donations = useMemo(() => getDonations(), []);
  const today = useMemo(() => getDonationsToday(), []);
  const byType = useMemo(() => getRevenueByType(), []);
  const byMonth = useMemo(() => getRevenueByMonth(), []);
  const history = useMemo(() => getRevenueHistory(30), []);
  const topDonors = useMemo(() => getTopDonors(8), []);
  const palette = useChartPalette();

  const [selected, setSelected] = useState<Donation | null>(null);
  const [batchOpen, setBatchOpen] = useState(false);

  const total = getTotalRevenue();
  const todayTotal = today.reduce((sum, d) => sum + d.amount, 0);
  const pending80G = donations.filter((d) => d.is80G).length;

  const columns = useMemo<ColumnDef<Donation, unknown>[]>(
    () => [
      {
        header: 'Receipt',
        accessorKey: 'receiptNumber',
        cell: ({ row }) => (
          <span className="font-mono text-2xs text-temple-gold">{row.original.receiptNumber}</span>
        ),
      },
      {
        header: 'Date',
        accessorKey: 'date',
        cell: ({ row }) => (
          <span className="font-mono text-2xs text-slate">
            {row.original.date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' })}
          </span>
        ),
      },
      {
        header: 'Donor',
        accessorKey: 'donorName',
        cell: ({ row }) => (
          <div>
            <p className="text-2xs text-ink">{row.original.donorName}</p>
            <p className="font-mono text-2xs text-slate">{maskPhone(row.original.phone)}</p>
          </div>
        ),
      },
      {
        header: 'Type',
        accessorKey: 'type',
        cell: ({ row }) => <Badge tone="blue">{row.original.type}</Badge>,
      },
      {
        header: 'Method',
        accessorKey: 'paymentMethod',
        cell: ({ row }) => (
          <span className="font-mono text-2xs uppercase text-slate">
            {row.original.paymentMethod}
          </span>
        ),
      },
      {
        header: 'Amount',
        accessorKey: 'amount',
        cell: ({ row }) => (
          <span className="font-mono text-2xs font-semibold text-ink">
            {formatINR(row.original.amount)}
          </span>
        ),
      },
      {
        header: '80G',
        accessorKey: 'is80G',
        cell: ({ row }) =>
          row.original.is80G ? <Badge tone="green">80G</Badge> : <span className="text-slate">—</span>,
      },
      {
        header: '',
        id: 'actions',
        cell: ({ row }) => (
          <Button size="xs" variant="ghost" onClick={() => setSelected(row.original)}>
            View
          </Button>
        ),
      },
    ],
    [],
  );

  return (
    <>
      <PageTitle
        title="Donation Tracker"
        subtitle="Hundi, seva, annadanam and construction receipts across six months"
        action={
          <Button
            variant="primary"
            leftIcon={<FileCheck2 className="h-3.5 w-3.5" />}
            onClick={() => setBatchOpen(true)}
          >
            Generate 80G batch
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total collected"
          value={formatINRCompact(total)}
          tone="green"
          icon={<TrendingUp className="h-4 w-4" />}
          footer={<span className="text-2xs text-slate">{donations.length} receipts</span>}
        />
        <StatCard label="Today" value={formatINRCompact(todayTotal)} tone="gold" footer={<span className="text-2xs text-slate">{today.length} receipts</span>} />
        <StatCard
          label="Average gift"
          value={formatINRCompact(Math.round(total / Math.max(1, donations.length)))}
        />
        <StatCard label="80G eligible" value={pending80G} tone="blue" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel className="xl:col-span-2" title="Revenue — last 30 days">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history} margin={{ top: 4, right: 8, left: -8, bottom: 0 }}>
                <defs>
                  <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={CHART.green} stopOpacity={0.45} />
                    <stop offset="100%" stopColor={CHART.green} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 9, fill: CHART.axis }} tickLine={false} axisLine={false} interval={3} />
                <YAxis
                  tick={{ fontSize: 10, fill: CHART.axis }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v: number) => formatINRCompact(v)}
                />
                <Tooltip
                  contentStyle={CHART.tooltip}
                  formatter={(value: number) => [formatINR(value), 'Collected']}
                />
                <Area type="monotone" dataKey="value" stroke={CHART.green} strokeWidth={2} fill="url(#revFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="By purpose">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byType} layout="vertical" margin={{ top: 4, right: 12, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 9, fill: CHART.axis }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v: number) => formatINRCompact(v)}
                />
                <YAxis
                  type="category"
                  dataKey="label"
                  tick={{ fontSize: 10, fill: CHART.axis }}
                  tickLine={false}
                  axisLine={false}
                  width={78}
                />
                <Tooltip
                  contentStyle={CHART.tooltip}
                  cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                  formatter={(value: number) => [formatINR(value), 'Collected']}
                />
                <Bar dataKey="value" radius={[0, 3, 3, 0]}>
                  {byType.map((entry, i) => (
                    <Cell key={entry.label} fill={palette[i % palette.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel className="xl:col-span-2" title="Monthly collection">
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byMonth} margin={{ top: 4, right: 8, left: -8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: CHART.axis }} tickLine={false} axisLine={false} />
                <YAxis
                  tick={{ fontSize: 10, fill: CHART.axis }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v: number) => formatINRCompact(v)}
                />
                <Tooltip contentStyle={CHART.tooltip} cursor={{ fill: 'rgba(255,255,255,0.04)' }} formatter={(value: number) => [formatINR(value), 'Collected']} />
                <Bar dataKey="value" fill={CHART.gold} radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Top donors" bodyClassName="p-0">
          <ol className="divide-y divide-admin-border/60">
            {topDonors.map((donor, i) => (
              <li key={donor.phone} className="flex items-center gap-3 px-4 py-2.5">
                <span className="w-5 font-mono text-2xs text-slate">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs text-ink">{donor.name}</p>
                  <p className="font-mono text-2xs text-slate">
                    {donor.count} gifts · {donor.city}
                  </p>
                </div>
                <span className="font-mono text-2xs font-semibold text-temple-gold">
                  {formatINRCompact(donor.total)}
                </span>
              </li>
            ))}
          </ol>
        </Panel>
      </div>

      <Panel className="mt-4" title="All donations">
        <DataTable
          data={donations}
          columns={columns}
          searchPlaceholder="Search donor, receipt or city"
          exportName="donations"
          pageSize={15}
        />
      </Panel>

      {/* Donor drawer */}
      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.donorName ?? ''}
      >
        {selected && (
          <div className="space-y-4">
            <div className="rounded-md border border-admin-border bg-admin-navy/50 p-4 text-center">
              <p className="text-2xs uppercase tracking-wider text-slate">Amount</p>
              <p className="font-mono text-3xl font-semibold text-temple-gold">
                {formatINR(selected.amount)}
              </p>
              {selected.is80G && (
                <Badge tone="green" className="mt-2">
                  80G eligible
                </Badge>
              )}
            </div>

            <dl className="grid grid-cols-2 gap-2">
              <Detail label="Receipt" value={selected.receiptNumber} />
              <Detail
                label="Date"
                value={selected.date.toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              />
              <Detail label="Purpose" value={selected.type} />
              <Detail label="Method" value={selected.paymentMethod.toUpperCase()} />
              <Detail label="Phone" value={selected.phone} />
              <Detail label="City" value={selected.city ?? '—'} />
              {selected.email && <Detail label="Email" value={selected.email} />}
              {selected.panNumber && <Detail label="PAN" value={selected.panNumber} />}
            </dl>

            <div className="flex gap-2">
              <Button
                variant="outline"
                fullWidth
                onClick={() => toast.success('Receipt PDF generated (simulated)')}
              >
                Download receipt
              </Button>
              {selected.is80G && (
                <Button
                  variant="primary"
                  fullWidth
                  onClick={() => toast.success('80G certificate generated (simulated)')}
                >
                  80G certificate
                </Button>
              )}
            </div>

            {/* Donor history */}
            <div>
              <p className="mb-2 text-2xs uppercase tracking-wider text-slate">
                Other gifts from this donor
              </p>
              <ul className="space-y-1.5">
                {donations
                  .filter((d) => d.phone === selected.phone && d.id !== selected.id)
                  .slice(0, 6)
                  .map((d) => (
                    <li
                      key={d.id}
                      className="flex items-center justify-between rounded border border-admin-border px-2.5 py-1.5"
                    >
                      <span className="font-mono text-2xs text-slate">
                        {d.date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' })}
                      </span>
                      <span className="text-2xs text-ink-soft">{d.type}</span>
                      <span className="font-mono text-2xs text-ink">{formatINR(d.amount)}</span>
                    </li>
                  ))}
                {donations.filter((d) => d.phone === selected.phone).length === 1 && (
                  <li className="text-2xs text-slate">First gift from this donor.</li>
                )}
              </ul>
            </div>
          </div>
        )}
      </Drawer>

      {/* 80G batch */}
      <Modal open={batchOpen} onClose={() => setBatchOpen(false)} title="Generate 80G certificates">
        <div className="space-y-4">
          <p className="text-xs text-slate">
            {pending80G} receipts are marked 80G eligible. Certificates are generated as a single
            PDF batch for the committee to sign.
          </p>
          <dl className="grid grid-cols-2 gap-2">
            <Detail label="Eligible receipts" value={String(pending80G)} />
            <Detail
              label="Total value"
              value={formatINRCompact(
                donations.filter((d) => d.is80G).reduce((s, d) => s + d.amount, 0),
              )}
            />
          </dl>
          <div className="flex gap-2">
            <Button variant="ghost" fullWidth onClick={() => setBatchOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              fullWidth
              onClick={() => {
                toast.success(`${pending80G} 80G certificates queued (simulated)`);
                setBatchOpen(false);
              }}
            >
              Generate batch
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-admin-border bg-admin-navy/50 p-2.5">
      <dt className="text-2xs uppercase tracking-wider text-slate">{label}</dt>
      <dd className="break-words font-mono text-xs capitalize text-ink">{value}</dd>
    </div>
  );
}
