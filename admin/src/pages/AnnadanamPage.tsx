import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import { Package, UtensilsCrossed } from 'lucide-react';
import { formatINR, formatNumber, type AnnadanamDay } from '@shared/index';
import { getAnnadanamSchedule, getAnnadanamToday, getStaff } from '@/lib/services';
import { PageTitle } from '@/components/layout';
import {
  Badge,
  Button,
  CHART,
  Drawer,
  Panel,
  ProgressBar,
  StatCard,
  Tab,
  TabList,
  TabPanel,
  Tabs,
} from '@/components/ui';
import { cn } from '@/lib/cn';

/** Per-meal consumption used to project inventory need. */
const INVENTORY = [
  { item: 'Rice', unit: 'kg', perMeal: 0.14, stock: 480 },
  { item: 'Toor dal', unit: 'kg', perMeal: 0.03, stock: 95 },
  { item: 'Vegetables', unit: 'kg', perMeal: 0.09, stock: 260 },
  { item: 'Cooking oil', unit: 'L', perMeal: 0.012, stock: 42 },
  { item: 'Curd', unit: 'L', perMeal: 0.05, stock: 130 },
  { item: 'Jaggery', unit: 'kg', perMeal: 0.015, stock: 28 },
  { item: 'Banana leaves', unit: 'pcs', perMeal: 1, stock: 2400 },
];

export default function AnnadanamPage() {
  const today = useMemo(() => getAnnadanamToday(), []);
  const schedule = useMemo(() => getAnnadanamSchedule(14), []);
  const staff = useMemo(() => getStaff(), []);
  const [selected, setSelected] = useState<AnnadanamDay | null>(null);

  const volunteers = useMemo(
    () => staff.filter((s) => s.department === 'Annadanam'),
    [staff],
  );

  const weekTotal = schedule.slice(0, 7).reduce((sum, d) => sum + d.plannedMeals, 0);
  const sponsored = schedule.filter((d) => d.sponsorName).length;
  const servedPct = Math.round((today.servedMeals / today.plannedMeals) * 100);

  const chartData = schedule.map((d) => ({
    label: d.date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
    value: d.plannedMeals,
    secondary: d.servedMeals,
  }));

  return (
    <>
      <PageTitle
        title="Annadanam Manager"
        subtitle="Meal planning, inventory projection and volunteer shifts"
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Served today"
          value={formatNumber(today.servedMeals)}
          tone="green"
          icon={<UtensilsCrossed className="h-4 w-4" />}
          footer={
            <span className="text-2xs text-slate">
              {servedPct}% of {formatNumber(today.plannedMeals)} planned
            </span>
          }
        />
        <StatCard label="Next 7 days" value={formatNumber(weekTotal)} unit="meals" tone="gold" />
        <StatCard
          label="Days sponsored"
          value={`${sponsored}/14`}
          tone={sponsored < 7 ? 'saffron' : 'green'}
        />
        <StatCard label="Volunteers on roll" value={volunteers.length} />
      </div>

      <Tabs defaultValue="planner" className="mt-4">
        <TabList>
          <Tab value="planner">Meal planner</Tab>
          <Tab value="inventory">Inventory</Tab>
          <Tab value="shifts">Volunteer shifts</Tab>
        </TabList>

        <TabPanel value="planner">
          <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
            <Panel title="Planned vs served — next 14 days">
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 4, right: 8, left: -14, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 9, fill: CHART.axis }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis tick={{ fontSize: 10, fill: CHART.axis }} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={CHART.tooltip} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                    <Bar dataKey="value" fill={CHART.gold} name="Planned" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="secondary" fill={CHART.green} name="Served" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Panel>

            <Panel title="Daily schedule" bodyClassName="p-0">
              <ul className="max-h-[22rem] divide-y divide-admin-border/60 overflow-y-auto">
                {schedule.map((day) => (
                  <li key={day.date.toISOString()}>
                    <button
                      type="button"
                      onClick={() => setSelected(day)}
                      className="w-full px-4 py-2.5 text-left transition-colors hover:bg-admin-hover"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-2xs text-ink">
                          {day.date.toLocaleDateString('en-IN', {
                            weekday: 'short',
                            day: '2-digit',
                            month: 'short',
                          })}
                        </span>
                        <span className="font-mono text-2xs text-temple-gold">
                          {formatNumber(day.plannedMeals)}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-2xs text-slate">
                        {day.sponsorName ?? 'Sponsorship open'}
                      </p>
                      {day.servedMeals > 0 && (
                        <ProgressBar
                          value={day.servedMeals}
                          max={day.plannedMeals}
                          tone="green"
                          className="mt-1.5"
                          label="Served"
                        />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </TabPanel>

        <TabPanel value="inventory">
          <Panel
            title={`Inventory — projected against ${formatNumber(weekTotal)} meals this week`}
            action={
              <Button
                variant="outline"
                leftIcon={<Package className="h-3.5 w-3.5" />}
                onClick={() => toast.success('Purchase order drafted (simulated)')}
              >
                Draft purchase order
              </Button>
            }
            bodyClassName="p-0"
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Item</th>
                  <th scope="col">In stock</th>
                  <th scope="col">Needed this week</th>
                  <th scope="col">Coverage</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {INVENTORY.map((row) => {
                  const needed = Math.round(row.perMeal * weekTotal);
                  const pct = Math.min(100, Math.round((row.stock / Math.max(1, needed)) * 100));
                  const short = row.stock < needed;
                  return (
                    <tr key={row.item}>
                      <td className="text-ink">{row.item}</td>
                      <td className="font-mono">
                        {formatNumber(row.stock)} {row.unit}
                      </td>
                      <td className="font-mono">
                        {formatNumber(needed)} {row.unit}
                      </td>
                      <td className="min-w-[8rem]">
                        <div className="flex items-center gap-2">
                          <ProgressBar
                            value={Math.min(row.stock, needed)}
                            max={needed}
                            tone={short ? 'crimson' : pct < 130 ? 'saffron' : 'green'}
                            className="flex-1"
                            label={`${row.item} coverage`}
                          />
                          <span className="w-10 text-right font-mono text-2xs text-ink">
                            {pct}%
                          </span>
                        </div>
                      </td>
                      <td>
                        <Badge tone={short ? 'crimson' : pct < 130 ? 'saffron' : 'green'}>
                          {short ? 'Reorder' : pct < 130 ? 'Low' : 'OK'}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Panel>
        </TabPanel>

        <TabPanel value="shifts">
          <Panel title="Volunteer shift board" bodyClassName="p-3">
            <div className="grid gap-3 sm:grid-cols-3">
              {(['morning', 'evening', 'night'] as const).map((shift) => {
                const list = volunteers.filter((v) => v.shift === shift);
                return (
                  <div key={shift} className="rounded-md border border-admin-border bg-admin-navy/50 p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <h3 className="text-xs font-semibold capitalize text-ink">{shift}</h3>
                      <Badge tone={list.length < 4 ? 'saffron' : 'green'}>{list.length}</Badge>
                    </div>
                    <ul className="space-y-1.5">
                      {list.length === 0 && (
                        <li className="text-2xs text-slate">No volunteers rostered</li>
                      )}
                      {list.map((v) => (
                        <li
                          key={v.id}
                          className="flex items-center justify-between gap-2 rounded border border-admin-border px-2 py-1.5"
                        >
                          <span className="truncate text-2xs text-ink">{v.name}</span>
                          <span
                            className={cn(
                              'h-1.5 w-1.5 shrink-0 rounded-full',
                              v.isOnDuty ? 'bg-temple-green' : 'bg-slate',
                            )}
                            aria-label={v.isOnDuty ? 'On duty' : 'Off duty'}
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </Panel>
        </TabPanel>
      </Tabs>

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={
          selected
            ? selected.date.toLocaleDateString('en-IN', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })
            : ''
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="rounded-md border border-admin-border bg-admin-navy/50 p-4 text-center">
              <p className="text-2xs uppercase tracking-wider text-slate">Planned meals</p>
              <p className="font-mono text-3xl font-semibold text-temple-gold">
                {formatNumber(selected.plannedMeals)}
              </p>
              {selected.servedMeals > 0 && (
                <>
                  <ProgressBar
                    value={selected.servedMeals}
                    max={selected.plannedMeals}
                    tone="green"
                    className="mt-3"
                  />
                  <p className="mt-1.5 font-mono text-2xs text-slate">
                    {formatNumber(selected.servedMeals)} served
                  </p>
                </>
              )}
            </div>

            <dl className="grid grid-cols-2 gap-2">
              <Detail label="Volunteers" value={String(selected.volunteers)} />
              <Detail
                label="Sponsor amount"
                value={selected.sponsorAmount ? formatINR(selected.sponsorAmount) : '—'}
              />
            </dl>

            <div className="rounded-md border border-admin-border bg-admin-navy/50 p-3">
              <p className="mb-1 text-2xs uppercase tracking-wider text-slate">Sponsor</p>
              <p className="text-xs text-ink">
                {selected.sponsorName ?? 'Open for sponsorship'}
              </p>
              {!selected.sponsorName && (
                <Button
                  size="xs"
                  variant="outline"
                  fullWidth
                  className="mt-2"
                  onClick={() => toast.info('Sponsorship request sent to the donor desk')}
                >
                  Request sponsorship
                </Button>
              )}
            </div>

            <div>
              <p className="mb-2 text-2xs uppercase tracking-wider text-slate">Menu</p>
              <ul className="flex flex-wrap gap-1.5">
                {selected.menu.map((item) => (
                  <li key={item}>
                    <Badge tone="gold">{item}</Badge>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Drawer>
    </>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-admin-border bg-admin-navy/50 p-2.5">
      <dt className="text-2xs uppercase tracking-wider text-slate">{label}</dt>
      <dd className="font-mono text-xs text-ink">{value}</dd>
    </div>
  );
}
