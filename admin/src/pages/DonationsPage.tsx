import { useDemo } from '@/components/Portal';
import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import {
  Area,
  AreaChart,
  CartesianGrid,

  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import { FileCheck2, ArrowRightLeft, Wallet, Utensils, Smartphone } from 'lucide-react';
import { formatINR, formatINRCompact, labelForType, maskPhone, type Donation } from '@shared/index';
import {
  getDonations,
  getDonationsToday,
  getRevenueByMonth,
  getRevenueByType,
  getRevenueHistory,
  getTopDonors,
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
  Tabs, TabList, Tab, TabPanel,
} from '@/components/ui';
import './ServiceSummary.css';
import './DonationsPage.css';

const fundColors = ['#16634e', '#e6a12e', '#4984ac', '#996bb5', '#da7351', '#4bb3a5'];

export default function DonationsPage() {
  const donations = useMemo(() => getDonations(), []);
  const today = useMemo(() => getDonationsToday(), []);
  const byType = useMemo(() => getRevenueByType(), []);
  const byMonth = useMemo(() => getRevenueByMonth(), []);
  const history = useMemo(() => getRevenueHistory(30), []);
  const topDonors = useMemo(() => getTopDonors(8), []);


  const [selected, setSelected] = useState<Donation | null>(null);
  const [batchOpen, setBatchOpen] = useState(false);

  const [period, pick] = useState(1);
  const [transfers, save] = useDemo<{ from: string; to: string; amount: number }[]>(
    'transfers',
    [],
  );
  const funds = byType.map((f) => ({
    ...f,
    value: transfers.reduce(
      (sum, t) => sum + (t.to === f.label ? t.amount : t.from === f.label ? -t.amount : 0),
      f.value,
    ),
  }));
  const meals = today.filter((d) => d.type === 'annadanam').reduce((a, d) => a + d.amount, 0);
  const digital = today
    .filter((d) => ['upi', 'online'].includes(d.paymentMethod))
    .reduce((a, d) => a + d.amount, 0);
  const cash = today
    .filter((d) => d.paymentMethod === 'cash' && d.type === 'hundi')
    .reduce((a, d) => a + d.amount, 0);
  const [fund, setFund] = useState('');
  const [method, setMethod] = useState('');
  const [eligible, setEligible] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [from, setFrom] = useState(byType[0]?.label);
  const [to, setTo] = useState(byType[1]?.label);
  const [amount, setAmount] = useState('');
  const available = funds.find(f => f.label === from)?.value ?? 0;
  const valid = from !== to && Number.isSafeInteger(+amount) && +amount > 0 && +amount <= available;
  const total = funds.reduce((sum, f) => sum + f.value, 0);
  const records = useMemo(() => donations.filter(d =>
    (!fund || labelForType(d.type) === fund) &&
    (!method || d.paymentMethod === method) && (!eligible || d.is80G)
  ).sort((a,b) => +b.date - +a.date), [donations, fund, method, eligible]);
  const hourly = Array.from({ length: 12 }, (_, i) => ({
    label: i * 2 + ':00',
    value: today
      .filter((d) => Math.floor(d.date.getHours() / 2) === i)
      .reduce((a, d) => a + d.amount, 0),
  }));
  const series = [hourly, history.slice(-7), history, byMonth][period];
  const collected = series.reduce((sum, point) => sum + point.value, 0);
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
            {row.original.date.toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: '2-digit',
            })}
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
        header: 'Fund',
        accessorFn: d => labelForType(d.type),
        cell: ({ row }) => <Badge tone="blue">{labelForType(row.original.type)}</Badge>,
      },
      {
        header: 'City', accessorKey: 'city',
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
          row.original.is80G ? (
            <Badge tone="green">80G</Badge>
          ) : (
            <span className="text-slate">—</span>
          ),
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
    <div className="giving-page">
      <PageTitle
        title="Donations & Funds"
        subtitle="Review collections and temple fund activity."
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

      <div className="service-summary">
        <section className="panel">
          <div><h2>Collected today</h2><strong>{formatINR(todayTotal)}</strong>
            <p>{today.length} receipts · ₹1.5L target</p></div>
          <div className="giving-track"><div style={{width: Math.min(100, todayTotal / 1500) + '%'}} /></div>
        </section>
        <section className="panel"><Utensils size={18}/>
          <div><h2>Annadhanam</h2><strong>{formatINR(meals)}</strong><p>Today · ₹60,000 goal</p></div>
        </section>
        <section className="panel"><Smartphone size={18}/>
          <div><h2>Digital payments</h2><strong>{formatINR(digital)}</strong><p>UPI & online today</p></div>
        </section>
        <section className="panel"><Wallet size={18}/>
          <div><h2>Hundi cash</h2><strong>{formatINR(cash)}</strong><p>Cash collected today</p></div>
        </section>
      </div>
      <div className="giving-insights">
        <section className="panel">
          <header>
            <h2>Collection trends</h2>
            <div className="service-switch" role="group" aria-label="Collection period">
              {['Today', '7 days', '30 days', 'Monthly'].map((label,i) => (
                <button key={label} aria-pressed={period === i} onClick={() => pick(i)}>{label}</button>
              ))}
            </div>
          </header>
          <p className="giving-total">{formatINR(collected)}
            <span>{['Today', 'Last 7 days', 'Last 30 days', 'All months'][period]}</span>
          </p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ top: 4, right: 8, left: -8, bottom: 0 }}>
                <defs>
                  <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#168365" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#168365" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 9, fill: CHART.axis }}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={16}
                />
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
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#168365"
                  strokeWidth={2}
                  fill="url(#revFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="panel">
          <header>
            <h2>Fund balances</h2>
            <button className="action solid" onClick={() => setTransferOpen(true)}>
              <ArrowRightLeft size={14}/> Transfer
            </button>
          </header>
          <p className="giving-total">{formatINR(total)} <span>All funds · Demo</span></p>
          <div className="giving-stack">
            {funds.map((f,i) => <div key={f.label} style={{background: fundColors[i], width: 100*f.value/(total || 1) + '%'}}/>)}
          </div>
          {funds.map((f,i) => (
            <div key={f.label} className="giving-fund">
              <i style={{background: fundColors[i]}}/>{f.label}
              <span>{(100*f.value/(total || 1)).toFixed(1)}%</span>
              <b>{formatINR(f.value)}</b>
            </div>
          ))}
        </section>
      </div>

      <Modal open={transferOpen} onClose={() => setTransferOpen(false)} title="Transfer between funds">
        <form className="giving-form" onSubmit={event => {
          event.preventDefault();
          if (!valid) return;
          save([...transfers, {from, to, amount: +amount}]);
          setAmount('');
          setTransferOpen(false);
          toast.success('Demo transfer recorded');
        }}>
          <p>Demo only. Changes last for this session.</p>
          <label>From
            <select value={from} onChange={event => {
              if (event.target.value === to) setTo(from);
              setFrom(event.target.value);
            }}>
              {funds.map(f => <option key={f.label}>{f.label}</option>)}
            </select>
          </label>
          <label>To
            <select value={to} onChange={event => setTo(event.target.value)}>
              {funds.filter(f => f.label !== from).map(f => <option key={f.label}>{f.label}</option>)}
            </select>
          </label>
          <label>Amount (₹)
            <input type="number" min="1" max={available} value={amount} required
              onChange={event => setAmount(event.target.value)} />
          </label>
          <p aria-live="polite">Available {formatINR(available)}
            {valid && ' · Remaining ' + formatINR(available - +amount)}
            {amount && !valid && ' · Enter a whole rupee amount within the balance.'}
          </p>
          <button className="solid disabled:opacity-50" disabled={!valid}>Record demo transfer</button>
        </form>
      </Modal>

      <Tabs defaultValue="receipts" className="mt-4">
        <TabList>
          <Tab value="receipts">Donations</Tab>
          <Tab value="donors">Top donors</Tab>
          <Tab value="transfers">Transfers ({transfers.length})</Tab>
        </TabList>
        <TabPanel value="transfers">
          <Panel title="Session transfers">
            {!transfers.length && <p>No demo transfers recorded this session.</p>}
            {transfers.slice().reverse().map((t,i) => (
              <p className="flex justify-between border-b border-admin-border py-3" key={i}>
                {t.from} → {t.to}<b>{formatINR(t.amount)}</b>
              </p>
            ))}
          </Panel>
        </TabPanel>
        <TabPanel value="donors">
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
        </TabPanel>
        <TabPanel value="receipts">
          <section className="panel giving-records">
            <div className="giving-filters">
              <select aria-label="Fund" value={fund} onChange={e => setFund(e.target.value)}>
                <option value="">All funds</option>
                {byType.map(f => <option key={f.label}>{f.label}</option>)}
              </select>
              <select aria-label="Payment method" value={method} onChange={e => setMethod(e.target.value)}>
                <option value="">All methods</option>
                {['upi','online','cash','cheque'].map(m => <option key={m} value={m}>{m.toUpperCase()}</option>)}
              </select>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={eligible} onChange={e => setEligible(e.target.checked)}/> 80G eligible
              </label>
              {(fund || method || eligible) && (
                <button onClick={() => { setFund(''); setMethod(''); setEligible(false); }}>Clear filters</button>
              )}
            </div>
        <DataTable
          data={records}
          columns={columns}
          searchPlaceholder="Search donor, receipt or city"
          exportName="donations"
          pageSize={15}
        />
          </section>
        </TabPanel>
      </Tabs>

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
                        {d.date.toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: '2-digit',
                        })}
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
            {pending80G} eligible receipts across all donations. This demo simulates a batch regardless of table filters.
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
    </div>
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
