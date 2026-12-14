import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Wrench, HeartPulse, Flame, Radio } from 'lucide-react';
import { PageTitle } from '@/components/layout';
import { Metrics, useDemo } from '@/components/Portal';
import { Modal } from '@/components/ui';
import { TEMPLE } from '@shared/index';

const rituals = [
  [TEMPLE.timings.morning.open, 'Ushathkala Pooja', 'Temple opening and dawn worship.'],
  [TEMPLE.timings.abhishekam, 'Abhishekam', 'Sacred bathing of Lord Murugan.'],
  ['08:00', 'Kalasandhi Pooja', 'Morning worship and vibhuti distribution.'],
  ['12:00', 'Uchikala Pooja', 'Midday worship and offerings.'],
  ['17:30', 'Sayaratchai Pooja', 'Evening worship at sunset.'],
  [TEMPLE.timings.deeparadhanai, 'Deeparadhanai', 'Offering of lamps at the sanctum.'],
  ['20:30', 'Arthajama Pooja', 'Closing prayers.'],
];
const issue = (title: string, detail: string, high = false) => ({
  title,
  detail,
  high,
  assigned: false,
  resolved: false,
});
export default function OperationsPage() {
  const [tickets, save] = useDemo('work-orders', [
    issue('North Gate Restrooms', 'Sanitation required', true),
    issue('East Wing AC Unit 2', 'Cooling interrupted', true),
    issue('Main Sanctum Lights', 'Bulb replacement'),
  ]);
  const [messages, post] = useDemo('broadcasts', [
    'Use the marked queue at the main entrance.',
    'Footwear counter open near the steps.',
  ]);
  const [staff, assign] = useDemo<Record<string, number>>('ritual-staff', {});
  const [dialog, open] = useState('');
  const now = new Date().toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  });
  const active = rituals.filter(([t]) => t <= now).length - 1;
  const live =
    now < TEMPLE.timings.evening.close &&
    (now < TEMPLE.timings.morning.close || now >= TEMPLE.timings.evening.open) &&
    active >= 0;
  const pending = tickets.filter((t) => !t.resolved);
  const high = pending.filter((t) => t.high).length;
  const health = Math.max(0, 100 - pending.length * 2);
  return (
    <>
      <PageTitle
        title="Temple Operations"
        subtitle="Manage rituals, facilities, and daily temple operations."
      />
      <div className="board">
        <Metrics
          items={[
            [
              'Maintenance Work',
              high,
              'High Priority',
              pending.length + ' issues active',
              high * 10,
              Wrench,
              '#d87c04',
            ],
            [
              'Facility Health',
              health + '%',
              'Today',
              pending.length + ' pending work orders',
              health,
              HeartPulse,
            ],
            [
              'Active Rituals',
              +live,
              'Daily schedule',
              rituals.length + ' poojas',
              (100 * (active + 1)) / rituals.length,
              Flame,
            ],
            [
              'Active Broadcasts',
              messages.length,
              'Information',
              'Temple displays',
              messages.length * 15,
              Radio,
            ],
          ]}
        />
        <div className="split">
          <section className="box">
            <div className="row">
              <h3>LIVE RITUAL COMMAND CENTER</h3>
              <span className="tag">● LIVE TRACKING</span>
            </div>
            <p>Today’s Daily Pooja Schedule</p>
            {rituals.map(([time, name, detail], i) => (
              <div key={name} className={'entry ' + (active === i && live ? 'bg-amber-50' : '')}>
                <div className="row">
                  <h3>
                    {time} &nbsp; {name}
                  </h3>
                  <span className="tag">
                    {i === active && live ? 'In Progress' : i <= active ? 'Completed' : 'Upcoming'}
                  </span>
                </div>
                <p>{detail}</p>
                {(i >= active || staff[name]) && (
                  <>
                    <button
                      className="action solid"
                      onClick={() => assign({ ...staff, [name]: (staff[name] ?? 0) + 1 })}
                    >
                      Add Staff ({staff[name] ?? 0})
                    </button>{' '}
                    <button className="action" onClick={() => open(name)}>
                      Announce
                    </button>
                  </>
                )}
              </div>
            ))}
            <div className="row mt-5">
              <Link className="action" to="/seva">
                Seva Manager
              </Link>
              <Link className="action" to="/events">
                Events
              </Link>
            </div>
          </section>
          <div className="space-y-5">
            <section className="box">
              <div className="row">
                <h3>FACILITY MAINTENANCE BOARD</h3>
                <button className="action solid" onClick={() => open('Log Issue')}>
                  + Log Issue
                </button>
              </div>
              {tickets.map((t, i) => (
                <div className="entry" key={i}>
                  <div className="row">
                    <h3>{t.title}</h3>
                    <span className="tag">
                      {t.resolved ? 'Resolved' : t.high ? 'High Priority' : 'Routine'}
                    </span>
                  </div>
                  <p>{t.detail}</p>
                  {!t.resolved && (
                    <div className="row">
                      <button
                        className="action"
                        disabled={t.assigned}
                        onClick={() =>
                          save(tickets.map((v, j) => (i === j ? { ...v, assigned: true } : v)))
                        }
                      >
                        {t.assigned ? 'Staff Dispatched' : 'Dispatch Staff'}
                      </button>
                      <button
                        className="action"
                        onClick={() =>
                          save(tickets.map((v, j) => (i === j ? { ...v, resolved: true } : v)))
                        }
                      >
                        Mark Resolved
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </section>
            <section className="box">
              <div className="row">
                <h3>ACTIVE BROADCASTS</h3>
                <button className="action" onClick={() => open('New Broadcast')}>
                  New Broadcast
                </button>
              </div>
              {messages.map((m, i) => (
                <div key={i} className="entry row">
                  {m}
                  <button
                    className="action"
                    onClick={() => post(messages.filter((_, j) => i !== j))}
                  >
                    Stop
                  </button>
                </div>
              ))}
            </section>
          </div>
        </div>
        <Modal open={!!dialog} onClose={() => open('')} title={dialog}>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const value = String(f.get('text')).trim();
              if (!value) return;
              if (dialog === 'Log Issue')
                save([issue(String(f.get('title')), value, f.has('priority')), ...tickets]);
              else post([value, ...messages]);
              open('');
            }}
          >
            {dialog === 'Log Issue' && (
              <>
                <input name="title" placeholder="Facility" required />
                <label>
                  <input type="checkbox" name="priority" /> High priority
                </label>
              </>
            )}
            <textarea
              required
              name="text"
              placeholder="Details"
              defaultValue={
                dialog === 'Log Issue' || dialog === 'New Broadcast'
                  ? ''
                  : dialog + ' at the main sanctum'
              }
            />
            <button className="solid">
              {dialog === 'Log Issue' ? 'Create Ticket' : 'Start Demo Broadcast'}
            </button>
          </form>
        </Modal>
      </div>
    </>
  );
}
