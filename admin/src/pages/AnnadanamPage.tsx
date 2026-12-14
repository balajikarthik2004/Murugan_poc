import { useDemo } from '@/components/Portal';
import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { toast } from 'sonner';
import { ChefHat, Clock, HandHeart, Leaf, Package, Users, UtensilsCrossed } from 'lucide-react';
import { formatINR, formatNumber, type AnnadanamDay } from '@shared/index';
import { getAnnadanamSchedule, getStaff } from '@/lib/services';
import { PageTitle } from '@/components/layout';
import {
  Badge,
  Button,
  CHART,
  Drawer,
  Modal,
  Panel,
  ProgressBar,
  Tab,
  TabList,
  TabPanel,
  Tabs,
} from '@/components/ui';
import './AnnadanamPage.css';
import './ServiceSummary.css';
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
  const plan = useMemo(() => getAnnadanamSchedule(14), []);
  const [served, saveServed] = useDemo<number>('served.' + plan[0].date.getTime(), plan[0].servedMeals);
  const today = { ...plan[0], servedMeals: served };
  const schedule = [today, ...plan.slice(1)];
  const [days, setDays] = useState(7);
  const [openOnly, setOpenOnly] = useState(false);
  const openDays = schedule.filter(day => !day.sponsorName);
  const staff = useMemo(() => getStaff(), []);
  const [selected, setSelected] = useState<AnnadanamDay | null>(null);

  const volunteers = useMemo(() => staff.filter((s) => s.department === 'Annadanam'), [staff]);

  const mealTotal = schedule.slice(0, days).reduce((sum, d) => sum + d.plannedMeals, 0);
  const [indents, request] = useDemo<Record<number, string[]>>('indent.' + today.date.getTime(), {});
  const indent = indents[days] ?? [];
  const [review, show] = useState(false);
  const inventory = INVENTORY.map((row) => {
    const needed = Math.ceil(mealTotal * row.perMeal);
    const pct = Math.floor((100 * row.stock) / Math.max(1, needed));
    return { ...row, needed, pct, short: row.stock < needed };
  });
  const needs = inventory.filter((r) => r.short)
    .map((r) => r.item + ' · ' + formatNumber(r.needed - r.stock) + ' ' + r.unit);

  const servedPct = Math.round((today.servedMeals / today.plannedMeals) * 100);

  const chartData = schedule.map((d) => ({
    label: d.date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
    value: d.plannedMeals,
    secondary: d.servedMeals,
  }));

  return (
    <div className="meal-page">
      <PageTitle
        title="Annadhanam"
        subtitle="Meal service, dining halls and kitchen supplies."
        action={
          <button className="action" onClick={() => setSelected(today)}>
            <UtensilsCrossed size={15} /> Today's plan
          </button>
        }
      />
      <div className="service-summary">
        <section className="panel">
          <div className="service-ring" style={{
            background: `conic-gradient(#ffca67 ${Math.min(100, servedPct)}%, #ffffff30 0)`,
          }}><b>{servedPct}%</b></div>
          <div><h2>Meals served</h2><strong>{formatNumber(today.servedMeals)}</strong>
            <p>of {formatNumber(today.plannedMeals)} planned</p></div>
        </section>
        <section className="panel">
          <Clock size={19} />
          <div><h2>In queue</h2><strong>24</strong><p>8 min estimated wait</p></div>
        </section>
        <section className="panel">
          <ChefHat size={19} />
          <div><h2>Kitchen status</h2><strong>{served >= today.plannedMeals ? 'Complete' : 'Cooking'}</strong>
            <p>{served >= today.plannedMeals ? 'Service finished' : formatNumber(today.plannedMeals - served) + ' meals remaining'}</p></div>
        </section>
        <section className="panel">
          <Users size={19} />
          <div><h2>Volunteers</h2><strong>{today.volunteers}</strong><p>Scheduled today</p></div>
        </section>
      </div>
      <div className="meal-overview">
        <div className="meal-service">
          <section className="panel meal-halls">
            <header><h2>Dining halls</h2><span>2 halls open</span></header>
            {[
              { name: 'Hall A', capacity: 200, occupied: 190, minutes: 8 },
              { name: 'Hall B', capacity: 150, occupied: 90, minutes: 15 },
            ].map(({name, capacity, occupied, minutes}) => {
              const pct = Math.round(occupied / capacity * 100);
              return (
                <div key={name}>
                  <header><h3>{name}</h3><b className={pct >= 90 ? 'busy' : ''}>{pct}% occupied</b></header>
                  <div className="meal-bar"><div style={{width: pct + '%', background: pct >= 90 ? '#d97633' : '#168365'}} /></div>
                  <p><strong>{capacity - occupied} of {capacity} seats free</strong><span>Turnover ~{minutes} min</span></p>
                </div>
              );
            })}
          </section>
          <section className="panel meal-menu">
            <header><Leaf size={17}/><h2>Today's menu</h2></header>
            <ul>{today.menu.map(item => <li key={item}>{item}</li>)}</ul>
          </section>
          <section className="panel meal-sponsor">
            <header><HandHeart size={18}/><h2>Today's sponsor</h2></header>
            <strong>{formatINR(today.sponsorAmount ?? 0)}</strong>
            <p>{today.sponsorName ?? 'Open for sponsorship'}</p>
            <button className="action" onClick={() => setSelected(today)}>View sponsorship</button>
          </section>
        </div>
        <section className="panel meal-stock">
          <header><h2>Kitchen inventory</h2><b className={needs.length ? 'busy' : ''}>
            {needs.length ? needs.length + ' to reorder' : 'Stock ready'}
          </b></header>
          <div className="meal-window">
            <p>{formatNumber(mealTotal)} planned meals</p>
            <div className="service-switch" aria-label="Inventory forecast" role="group">
              {[1, 7, 14].map(n => (
                <button key={n} aria-pressed={days === n} onClick={() => setDays(n)}>
                  {n === 1 ? 'Today' : n + ' days'}
                </button>
              ))}
            </div>
          </div>
          <ul>
            {inventory.map(({ item, unit, stock, pct, short }) => (
              <li key={item}>
                <strong>{item}</strong>
                <span>{formatNumber(stock)} {unit}</span>
                <div className="meal-bar"><div style={{
                  width: Math.min(pct, 100) + '%',
                  background: short ? '#c75334' : pct < 130 ? '#dfa13a' : '#168365',
                }}/></div>
                <span className={short ? 'short' : ''}>{pct}%</span>
              </li>
            ))}
          </ul>
          <button className="action solid" onClick={() => show(true)}>
            <Package size={15}/> Review indent ({needs.length})
          </button>
          {indent.length > 0 && <p>Demo indent saved · {indent.length} items</p>}
        </section>
      </div>
      <div className="board">
        <Modal open={review} onClose={() => show(false)} title={days + "-day indent request"}>
          {needs.length
            ? needs.map((item) => <p className="border-b border-admin-border py-2 text-sm" key={item}>{item}</p>)
            : 'Stock covers planned meals.'}
          <button
            className="solid mt-3"
            disabled={!needs.length}
            onClick={() => {
              request({ ...indents, [days]: needs });
              toast.success('Indent saved for this session');
              show(false);
            }}
          >
            Save demo request
          </button>
        </Modal>
      </div>
      <Tabs defaultValue="planner" className="mt-4">
        <TabList>
          <Tab value="planner">Meal planner</Tab>
          <Tab value="inventory">Inventory</Tab>
          <Tab value="shifts">Volunteer shifts</Tab>
        </TabList>

        <TabPanel value="planner">
          <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
            <Panel title="14-day meal plan">
              <div className="meal-key mb-4"><span>Planned</span><span>Served</span></div>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 4, right: 8, left: -14, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: CHART.axis }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: CHART.axis }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={CHART.tooltip}
                      cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                    />
                    <Bar dataKey="value" fill="#e6a12e" name="Planned" radius={[2, 2, 0, 0]} />
                    <Bar
                      dataKey="secondary"
                      fill="#168365"
                      name="Served"
                      radius={[2, 2, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Panel>

            <Panel title="Daily schedule" bodyClassName="p-0" action={
              <button className="action" aria-pressed={openOnly} onClick={() => setOpenOnly(!openOnly)}>
                Sponsorship open ({openDays.length})
              </button>
            }>
              <ul className="max-h-[22rem] divide-y divide-admin-border/60 overflow-y-auto">
                {openOnly && !openDays.length && <li className="p-4">All days sponsored</li>}
                {(openOnly ? openDays : schedule).map((day) => (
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
            title={`Inventory — projected against ${formatNumber(mealTotal)} meals · ${days === 1 ? 'today' : days + ' days'}`}
            action={
              <Button
                variant="outline"
                leftIcon={<Package className="h-3.5 w-3.5" />}
                onClick={() => show(true)}
              >
                Review indent
              </Button>
            }
            bodyClassName="overflow-x-auto p-0"
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Item</th>
                  <th scope="col">In stock</th>
                  <th scope="col">Required</th>
                  <th scope="col">Coverage</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map((row) => {
                  const { needed, pct, short } = row;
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
                  <div
                    key={shift}
                    className="rounded-md border border-admin-border bg-admin-navy/50 p-3"
                  >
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

            {+selected.date === +today.date && (
              <form className="meal-update" onSubmit={event => {
                event.preventDefault();
                const count = Number(new FormData(event.currentTarget).get('count'));
                saveServed(count);
                setSelected({ ...today, servedMeals: count });
                toast.success('Meal count updated for this session');
              }}>
                <label htmlFor="meal-count">Total meals served today</label>
                <div className="flex gap-2">
                  <input id="meal-count" name="count" type="number" min="0" max={today.plannedMeals}
                    required defaultValue={served} className="min-w-0 flex-1 rounded-lg border border-admin-border px-3" />
                  <button className="solid">Update count</button>
                </div>
                <p>Demo updates last for this session.</p>
              </form>
            )}
            <dl className="grid grid-cols-2 gap-2">
              <Detail label="Volunteers" value={String(selected.volunteers)} />
              <Detail
                label="Sponsor amount"
                value={selected.sponsorAmount ? formatINR(selected.sponsorAmount) : '—'}
              />
            </dl>

            <div className="rounded-md border border-admin-border bg-admin-navy/50 p-3">
              <p className="mb-1 text-2xs uppercase tracking-wider text-slate">Sponsor</p>
              <p className="text-xs text-ink">{selected.sponsorName ?? 'Open for sponsorship'}</p>
              {!selected.sponsorName && (
                <Button
                  size="xs"
                  variant="outline"
                  fullWidth
                  className="mt-2"
                  onClick={() => toast.info('Sponsorship request simulated')}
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
    </div>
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
