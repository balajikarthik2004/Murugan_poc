import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Clock, ListOrdered, Search, Ticket } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { PageTitle } from '@/components/layout';
import { useDemo } from '@/components/Portal';
import { getTokens, getSlots } from '@/lib/services';
import { formatNumber } from '@shared/index';
import './BookingsPage.css';

const tiers = [
  { name: 'General', price: 0, wait: 180, color: '#14765f' },
  { name: 'Special', price: 100, wait: 45, color: '#3986c4' },
  { name: 'Quick', price: 200, wait: 20, color: '#e69b22' },
  { name: 'VIP', price: 300, wait: 5, color: '#8b61bf' },
];

function amount(value: number) {
  return value ? '₹' + formatNumber(value) : 'Free';
}

const pageSize = 8;

export default function BookingsPage() {
  const [closed, setClosed] = useDemo<number[]>('counters', []);
  const [category, setCategory] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const { bookings, slots, totals } = useMemo(() => {
    const bookings = getTokens()
      .filter((t) => t.status !== 'cancelled')
      .map((t, i) => ({
        ...t,
        tier: t.priority === 'vip' ? 3 : i % 7 === 0 ? 2 : i % 3 === 0 ? 1 : 0,
      }))
      .sort((a, b) => +b.bookedAt - +a.bookedAt)
      .map((t, i) => ({ ...t, payment: t.tier ? ['UPI', 'Card', 'Cash'][i % 3] : '—' }));
    const totals = tiers.map(() => 0);
    const slots = getSlots().map((slot) => {
      const counts = tiers.map(() => 0);
      for (const booking of bookings) {
        if (booking.slotId !== slot.id) continue;
        counts[booking.tier] += booking.devotee.count;
        totals[booking.tier] += booking.devotee.count;
      }
      return { time: slot.startTime, counts };
    });
    return { bookings, slots, totals };
  }, []);

  const visible = (i: number) => !category || tiers[i].name === category;
  const search = query.trim().toLowerCase();
  const results = bookings.filter((b) =>
    visible(b.tier) && (b.tokenNumber + ' ' + b.devotee.name).toLowerCase().includes(search),
  );
  const start = page * pageSize;

  return (
    <div className="bookings-page">
      <PageTitle
        title="Bookings"
        subtitle="Today's darshan tickets, time slots and counter availability."
        action={
          <>
            <Link className="action" to="/queue"><ListOrdered size={15} /> Queue &amp; tokens</Link>
            <Link className="action" to="/queue/slots"><CalendarDays size={15} /> Manage slots</Link>
          </>
        }
      />
      <div className="bk-summary">
        {tiers.map((tier, i) => (
          <section className="panel" key={tier.name}>
            <header>
              <Ticket size={17} color={tier.color} />
              <h2>{tier.name} Darshan</h2>
              <b>{amount(tier.price)}</b>
            </header>
            <div><strong>{totals[i]}</strong> tickets</div>
            <p><Clock size={13} /> Estimated wait · {tier.wait} min</p>
          </section>
        ))}
      </div>
      <div className="bk-overview">
        <section className="panel bk-chart">
          <header>
            <h2>Devotees by time slot</h2>
            <select
              aria-label="Filter chart and bookings by darshan type"
              value={category}
              onChange={(event) => { setCategory(event.target.value); setPage(0); }}
            >
              <option value="">All categories</option>
              {tiers.map(({ name }) => <option key={name}>{name}</option>)}
            </select>
          </header>
          <div className="bk-key">
            {tiers.map(({ name, color }, i) => visible(i) && (
              <span key={name}><i style={{ background: color }} />{name}</span>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={205}>
            <BarChart data={slots} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} accessibilityLayer>
              <CartesianGrid vertical={false} stroke="#e7e3db" strokeDasharray="4 4" />
              <XAxis dataKey="time" interval="preserveStartEnd" tickLine={false} axisLine={false} minTickGap={12}
                tickMargin={10} tick={{ fontSize: 11, fill: '#526760' }} />
              <YAxis width={30} allowDecimals={false} axisLine={false} tickLine={false}
                tick={{ fontSize: 11, fill: '#526760' }} />
              <Tooltip cursor={{ fill: '#103b300a' }} contentStyle={{ borderRadius: 10, fontSize: 12 }} />
              {tiers.map(({ name, color }, i) => visible(i) && (
                <Bar key={name} name={name} dataKey={`counts[${i}]`} stackId="tickets"
                  fill={color} maxBarSize={32} isAnimationActive={false} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </section>
        <section className="panel bk-counters">
          <header><h2>Ticket counters</h2><b>{tiers.length - closed.length} open</b></header>
          {tiers.map(({ name, color }, i) => {
            const open = !closed.includes(i);
            return (
              <div key={name}>
                <i style={{ background: color }} />
                <strong>{name} Darshan</strong>
                <span>{open ? 'Open' : 'Closed'}</span>
                <button
                  type="button"
                  role="switch"
                  aria-label={name + ' Darshan counter'}
                  aria-checked={open}
                  onClick={() => setClosed(open ? [...closed, i] : closed.filter((v) => v !== i))}
                />
              </div>
            );
          })}
        </section>
      </div>
      <section className="panel bk-list">
        <header>
          <h2>{category ? category + ' bookings' : 'Recent bookings'} <b>{results.length}</b></h2>
          <label>
            <Search size={16} />
            <input type="search" placeholder="Search name or booking ID" aria-label="Search bookings"
              value={query} onChange={(event) => { setQuery(event.target.value); setPage(0); }} />
          </label>
        </header>
        <table>
          <thead>
            <tr>{['Devotee / Booking ID', 'Darshan', 'Tickets', 'Slot', 'Booked on', 'Payment', 'Amount']
              .map((heading) => <th key={heading}>{heading}</th>)}</tr>
          </thead>
          <tbody>
            {results.slice(start, start + pageSize).map((b) => {
              const tier = tiers[b.tier];
              return (
                <tr key={b.id}>
                  <td><strong>{b.devotee.name}</strong><small>{b.tokenNumber}</small></td>
                  <td><i style={{ background: tier.color }} />{tier.name}</td>
                  <td data-label="Tickets">{b.devotee.count}</td>
                  <td data-label="Slot">{b.slotTime.split(' - ')[0]}</td>
                  <td data-label="Booked on">{b.bookedAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    <small>{b.bookedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</small>
                  </td>
                  <td data-label="Payment">{b.payment}</td>
                  <td data-label="Amount"><strong>{amount(tier.price * b.devotee.count)}</strong></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {results.length === 0 ? <p>No bookings match your search or category.</p> : (
          <footer>
            <span>{start + 1}–{Math.min(start + pageSize, results.length)} of {results.length}</span>
            <button disabled={!page} onClick={() => setPage(page - 1)}>Previous</button>
            <button disabled={start + pageSize >= results.length} onClick={() => setPage(page + 1)}>Next</button>
          </footer>
        )}
      </section>
    </div>
  );
}
