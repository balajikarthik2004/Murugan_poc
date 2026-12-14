import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Ticket } from 'lucide-react';
import { PageTitle } from '@/components/layout';
import { Graph, Ledger, Metrics, useDemo, colors } from '@/components/Portal';
import { getTokens, getSlots } from '@/lib/services';
import { formatNumber } from '@shared/index';

const tiers = ['General Darshan', '₹100 Special', '₹200 Quick', '₹300 VIP'];
const prices = ['Free', '₹100', '₹200', '₹300'];
export default function BookingsPage() {
  const [closed, set] = useDemo<number[]>('counters', []);
  const bookings = useMemo(
    () =>
      getTokens()
        .filter((t) => t.status !== 'cancelled')
        .map((t, i) => ({
          ...t,
          tier: t.priority === 'vip' ? 3 : i % 7 === 0 ? 2 : i % 3 === 0 ? 1 : 0,
        }))
        .sort((a, b) => +b.bookedAt - +a.bookedAt),
    [],
  );
  const slots = getSlots();
  const count = (i: number, h?: number) =>
    bookings.reduce(
      (n, t) =>
        n +
        (t.tier === i &&
        (h === undefined ||
          parseInt(slots.find((slot) => slot.id === t.slotId)?.startTime ?? '') === h)
          ? t.devotee.count
          : 0),
      0,
    );
  const data = Array.from({ length: 17 }, (_, i) => ({
    label: i + 5 + ':00',
    ...Object.fromEntries(tiers.map((t, j) => [t, count(j, i + 5)])),
  }));
  return (
    <>
      <PageTitle
        title="Bookings"
        subtitle="Track bookings, ticket categories, and darshan entry flow."
      />
      <div className="board">
        <Metrics
          items={tiers.map((t, i) => [
            t,
            [180, 45, 20, 5][i] + ' min',
            prices[i],
            formatNumber(count(i)) + ' sold today · ' + (closed.includes(i) ? 'Closed' : prices[i]),
            (count(i) * 100) / Math.max(1, count(0)),
            Ticket,
            colors[i],
          ])}
        />
        <div className="wide-grid">
          <section className="box">
            <h2>Hourly Entry Flow</h2>
            <p>DEVOTEES BY TICKET TIER</p>
            <Graph data={data} series={tiers} />
            <div className="flex justify-center gap-4 flex-wrap">
              {tiers.map((t, i) => (
                <b key={t} style={{ color: colors[i] }}>
                  ● {t}
                </b>
              ))}
            </div>
          </section>
          <section className="box">
            <h3>TICKET COUNTER CONTROLS</h3>
            {tiers.map((t, i) => (
              <div className="entry row" key={t}>
                <div>
                  <b>● &nbsp; {t}</b>
                  <p>Counters: {closed.includes(i) ? 'Closed' : 'Active'}</p>
                </div>
                <button
                  className="action"
                  onClick={() =>
                    set(closed.includes(i) ? closed.filter((v) => v !== i) : [...closed, i])
                  }
                >
                  {closed.includes(i) ? 'OPEN' : 'CLOSE'}
                </button>
              </div>
            ))}
          </section>
        </div>
        <Ledger
          title="RECENT BOOKINGS"
          action={
            <div className="flex gap-2">
              <Link className="action" to="/queue">
                Queue & Tokens
              </Link>
              <Link className="action" to="/queue/slots">
                Slots
              </Link>
            </div>
          }
          headers={[
            'Booking ID',
            'Devotee Name',
            'Category Mode',
            'Date',
            'Paid Timing',
            'Payment Mode',
            'Amount Paid',
          ]}
          rows={bookings
            .slice(0, 20)
            .map((t, i) => [
              t.tokenNumber,
              t.devotee.name,
              tiers[t.tier],
              t.bookedAt.toLocaleDateString('en-IN'),
              t.bookedAt.toLocaleTimeString('en-IN'),
              t.tier ? ['UPI', 'Card', 'Cash'][i % 3] : '—',
              t.tier ? '₹' + t.tier * 100 * t.devotee.count : 'Free',
            ])}
        />
      </div>
    </>
  );
}
