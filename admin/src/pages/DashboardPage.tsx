import { useMemo, useState } from 'react';
import { Activity, Clock, UsersRound, Gauge, Sparkles, Timer } from 'lucide-react';
import { toast } from 'sonner';
import { TEMPLE, formatNumber as fmt, occupancyPct } from '@shared/index';
import { getDailyCurve, getTodayFootfall } from '@/lib/services';
import { useLiveCrowd } from '@/hooks';
import { useCrowdStore } from '@/store/crowdStore';
import { Graph, Meter, Metrics, Tabs, useDemo, colors } from '@/components/Portal';
import { Modal } from '@/components/ui';

const lanes = ['Common', '₹20 Ticket', '₹100 Ticket', 'VIP'];
const history = Array.from({ length: 12 }, (_, i) => ({
  label: 9 + Math.floor(i / 2) + ':' + (i % 2 ? '30' : '00'),
  ...Object.fromEntries(
    lanes.map((l, j) => [
      l,
      Math.round(
        [52, 46, 28, 8][j] * (0.62 + 0.03 * i + 0.14 * Math.sin(i + j) * Math.sin((11 - i) / 3)),
      ),
    ]),
  ),
}));
const suggestions = [
  [
    'Urgent',
    'Open Main Entry Gate',
    'Resume batches at the main entrance to ease the approaching queue.',
  ],
  ['Warning', 'Reinforce darshan lanes', 'Assign two additional attendants to the busiest queues.'],
  ['Info', 'Evening Rush Preparation', 'Position staff at the hilltop steps for the evening peak.'],
  ['Success', 'Queue flow review', 'Record the latest queue review for the duty team.'],
];
export default function DashboardPage() {
  const { snapshot, trend } = useLiveCrowd();
  const setGate = useCrowdStore((s) => s.setGate);
  const [period, setPeriod] = useState(0),
    [lane, setLane] = useState(0);
  const [done, mark] = useDemo<string[]>('suggestions', []);
  const [queue, save] = useDemo('queue-v2', {
    paused: false,
    extra: false,
    merged: false,
    clear: false,
    auto: true,
    rate: 10,
    target: 45,
    hide: false,
  });
  const [dialog, open] = useState('');
  const [announcement, announce] = useDemo('announcement', '');
  const corridor = snapshot.zones.find((z) => z.id === 'queue-corridor')!;
  const curve = useMemo(() => getDailyCurve(), []);
  const peak = curve.reduce((a, b) => (a.value > b.value ? a : b));
  const now = snapshot.takenAt.getHours();
  const next = curve
    .filter((p) => parseInt(p.label) > now)
    .reduce((a, b) => (a.value > b.value ? a : b), { label: 'Tomorrow', value: 0 });
  const data = curve
    .map((p) => ({
      label: p.label,
      Actual: parseInt(p.label) <= now ? p.value : null,
      'AI Prediction': parseInt(p.label) >= now ? p.value : null,
    }))
    .filter((p) => !period || (period === 1 ? parseInt(p.label) < 13 : parseInt(p.label) >= 13));
  const max = snapshot.zones.reduce((s, z) => s + z.maxCapacity, 0);
  const pct = Math.round((snapshot.totalCount * 100) / max);
  const busy = snapshot.zones.reduce((a, b) => (occupancyPct(a) > occupancyPct(b) ? a : b));
  const density = Math.round(occupancyPct(busy) * 100);
  const waits = [52, 46, 28, 8];
  const boundaries = [0, 0.42, 0.78, 0.96, 1].map((f) => Math.round(f * corridor.currentCount));
  const records = lanes.map((label, i) => ({
    label: label.replace(' Ticket', '') + ' Darshan',
    count: boundaries[i + 1] - boundaries[i],
    cap: [75, 65, 32, 8][i],
    wait: waits[i],
    staff: [3, 2, 2, 1][i] + (done[1] === 'Executed' && i < 2 ? 1 : 0),
  }));
  if (queue.merged)
    records.splice(0, 2, {
      label: 'Common & ₹20',
      count: boundaries[2],
      cap: 140,
      wait: 49,
      staff: records[0].staff + records[1].staff,
    });
  if (queue.extra) {
    const moved = Math.floor(records[0].count / 4);
    records[0].count -= moved;
    records[0].wait -= 12;
    records.push({ label: 'Special Darshan', count: moved, cap: 36, wait: 16, staff: 2 });
  }
  if (queue.clear)
    records.forEach((r) => {
      r.count = 0;
      r.wait = 0;
    });
  function complete(i: number, execute: boolean) {
    const updated = done.slice();
    updated[i] = execute ? 'Executed' : 'Dismissed';
    mark(updated);
    if (execute && i === 0 && !useCrowdStore.getState().lockdown) setGate('entry-gate', true);
    if (execute) toast.success('Demo action recorded · ' + suggestions[i][1]);
  }
  const patch = (change: Partial<typeof queue>) => save({ ...queue, ...change });
  if (queue.auto && !queue.paused && records[0].wait > queue.target && records[0].count > 0) {
    const spare = records.find((r) => r.wait < queue.target / 2 && r.staff > 1);
    if (spare) {
      spare.staff--;
      records[0].staff++;
      records[0].wait = Math.round((records[0].wait * (records[0].staff - 1)) / records[0].staff);
    }
  }
  const wait = records[0].count ? records[0].wait : 0;
  return (
    <div className="board">
      <section className="summary">
        <div>
          <h1>{TEMPLE.name}</h1>
          <p>Crowd Intelligence Dashboard</p>
          <span>● Live &nbsp; · Updated {snapshot.takenAt.toLocaleTimeString('en-GB')}</span>
        </div>
        <div className="capacity">
          <div style={{ background: 'conic-gradient(#e49d27 ' + pct + '%, #ffffff25 0)' }}>
            <div>
              <b>{pct}%</b>Capacity
            </div>
          </div>
          <div>
            <strong>{fmt(snapshot.totalCount)}</strong>Devotees currently inside
          </div>
        </div>
        <div>
          {[
            ["Today's total devotees", fmt(getTodayFootfall())],
            ['Peak (' + peak.label + ')', fmt(peak.value)],
            ['Darshan flow rate', fmt(queue.paused ? 0 : queue.rate * 60) + ' / hr'],
            ['Next peak (' + next.label + ')', next.value ? fmt(next.value) + ' expected' : '—'],
          ].map(([l, v]) => (
            <div key={l} className="row">
              {l}
              <b>{v}</b>
            </div>
          ))}
        </div>
      </section>
      <Metrics
        items={[
          [
            'Current Queue Wait',
            <>
              {wait}
              <small> mins</small>
            </>,
            queue.paused ? 'Paused' : wait > queue.target ? 'Busy' : 'Normal',
            records[0].label + ' · ' + (queue.auto ? 'Auto' : 'Manual'),
            (wait / 75) * 100,
            Clock,
            '#995904',
          ],
          [
            'Crowd Capacity',
            <>
              {pct}
              <small> %</small>
            </>,
            trend,
            fmt(snapshot.totalCount) + ' inside · Max ' + fmt(max),
            pct,
            UsersRound,
            colors[2],
          ],
          [
            'In Queue',
            records.reduce((sum, r) => sum + r.count, 0),
            queue.paused ? 'Paused' : 'Active',
            records.length + ' darshan lanes',
            queue.clear ? 0 : occupancyPct(corridor) * 100,
            Activity,
            colors[1],
          ],
          [
            'Congestion Level',
            busy.densityLevel.toUpperCase(),
            density + '% density',
            busy.name,
            density,
            Gauge,
            colors[density >= 85 ? 4 : density >= 70 ? 2 : 3],
          ],
        ]}
      />
      <section>
        <h2 className="section-label">
          <Sparkles /> AI Smart Suggestions
        </h2>
        <div className="tiles">
          {suggestions.map(([level, title, text], i) => (
            <article key={title} className="box suggestion">
              <span
                className="tag"
                style={{
                  color: colors[[4, 2, 1, 3][i]],
                  background: colors[[4, 2, 1, 3][i]] + '15',
                }}
              >
                {level.toUpperCase()}
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
              <div className="row">
                {done[i] ? (
                  <>
                    <b>{done[i]}</b>
                    <button
                      className="action"
                      onClick={() => mark(done.map((d, j) => (j === i ? '' : d)))}
                    >
                      Show again
                    </button>
                  </>
                ) : (
                  <>
                    <button className="action solid" onClick={() => complete(i, true)}>
                      Execute
                    </button>
                    <button className="action" onClick={() => complete(i, false)}>
                      Dismiss
                    </button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
      <div className="split">
        <section className="box chart">
          <div className="row flex-wrap">
            <h2>
              <Activity /> Today's Hourly Footfall
            </h2>
            <Tabs items={['All Day', 'Morning', 'Evening']} active={period} select={setPeriod} />
          </div>
          <p>Recorded actuals & AI projected rush (5 AM – 9 PM)</p>
          <div className="row chart-stats">
            {[
              ['Currently inside', fmt(snapshot.totalCount)],
              ['Day peak', fmt(peak.value) + ' (' + peak.label + ')'],
              ['Devotees today', fmt(getTodayFootfall())],
            ].map(([l, v]) => (
              <div key={l}>
                {l.toUpperCase()}
                <h3>{v}</h3>
              </div>
            ))}
          </div>
          <Graph data={data} series={['Actual', 'AI Prediction']} />
          <footer>━ Recorded Actuals &nbsp; ··· AI Prediction</footer>
        </section>
        <section className="box chart">
          <div className="row">
            <h2>
              <Clock /> Queue Wait Time Trend
            </h2>
            <span className="tag">Avg: {lane ? waits[lane - 1] : 34} mins</span>
          </div>
          <p>6-hour telemetry across 4 queue lines (9:00 AM – 2:30 PM)</p>
          <Tabs
            items={['All Lanes', ...lanes.map((l, i) => l + ' ' + waits[i] + 'm')]}
            active={lane}
            select={setLane}
          />
          <Graph
            data={history}
            series={lane ? [lanes[lane - 1]] : lanes}
            threshold={queue.target}
          />
          <footer>
            Simulated wait duration across darshan lanes.
            <p>
              {wait > queue.target
                ? 'Common queue is ' +
                  (wait - queue.target) +
                  ' min over the ' +
                  queue.target +
                  ' min threshold'
                : 'Common queue within target'}
            </p>
          </footer>
        </section>
      </div>
      <section>
        <h2 className="section-label">
          <Timer /> Live Queue Management
        </h2>
        <div className="tiles">
          {records.map((r) => (
            <article className="box" key={r.label}>
              <div className="row">
                <h3>{r.label}</h3>
                <span className="tag">{queue.paused ? 'PAUSED' : '● ACTIVE'}</span>
              </div>
              <p className="my-4">
                <strong className="text-2xl">{r.count}</strong> / {r.cap} inside
              </p>
              <Meter value={(100 * r.count) / r.cap} />
              <div className="row mt-6 border-t pt-4">
                WAIT TIME <b>{r.wait} mins</b> ATTENDANTS <b>{r.staff}</b>
              </div>
            </article>
          ))}
        </div>
      </section>
      <div className="thirds">
        <div className="box">
          <h3>AI Optimization Recommended</h3>
          <h2 className="my-4">
            {queue.extra ? 'Special Darshan Lane Open' : 'Open Special Darshan Lane'}
          </h2>
          {!queue.extra && !queue.hide && (
            <>
              <p className="mb-6">Split the main queue to reduce projected wait times.</p>
              <button className="action solid" onClick={() => patch({ extra: true })}>
                Execute
              </button>{' '}
              <button className="action" onClick={() => patch({ hide: true })}>
                Dismiss
              </button>
            </>
          )}
          {announcement && <p>Last demo announcement · {announcement}</p>}
        </div>
        <div className="box grid gap-2">
          <h3>Queue Actions</h3>
          <button className="action" onClick={() => patch({ extra: !queue.extra })}>
            {queue.extra ? 'Close Special Lane' : 'Open New Lane'}
          </button>
          <button className="action" onClick={() => patch({ paused: !queue.paused, clear: false })}>
            {queue.paused ? 'Resume Intake' : 'Pause Intake'}
          </button>
          <button className="action" onClick={() => open('Announce Wait')}>
            Announce Wait
          </button>
          <button className="action" onClick={() => patch({ merged: !queue.merged })}>
            {queue.merged ? 'Separate Lanes' : 'Merge Common & ₹20'}
          </button>
          <button className="action" onClick={() => open('Emergency Clear')}>
            Emergency Clear
          </button>
        </div>
        <div className="box grid gap-4">
          <h3>Queue Config</h3>
          {(['rate', 'target'] as const).map((k) => (
            <label key={k}>
              <span className="row">
                {k === 'rate' ? 'Max intake rate' : 'Target wait time'}
                <b>
                  {queue[k]} {k === 'rate' ? 'ppl/m' : 'mins'}
                </b>
              </span>
              <input
                className="w-full accent-temple-green"
                type="range"
                min={k === 'rate' ? 1 : 10}
                max={k === 'rate' ? 15 : 120}
                step={k === 'rate' ? 1 : 5}
                value={queue[k]}
                onChange={(e) => patch({ [k]: +e.target.value })}
              />
            </label>
          ))}
          <div className="row">
            Auto-balance
            <button
              className="action"
              aria-pressed={queue.auto}
              onClick={() => patch({ auto: !queue.auto })}
            >
              {queue.auto ? '● ON' : 'OFF'}
            </button>
          </div>
        </div>
      </div>
      <Modal title={dialog} open={!!dialog} onClose={() => open('')}>
        <p>
          {dialog === 'Emergency Clear'
            ? 'Clear all simulated queues and pause intake?'
            : 'Announce the current ' + wait + ' minute wait in the demo?'}
        </p>
        <button
          className="solid mt-4"
          onClick={() => {
            if (dialog === 'Emergency Clear') patch({ clear: true, paused: true });
            else announce(wait + ' minute wait');
            open('');
          }}
        >
          Confirm
        </button>
      </Modal>
    </div>
  );
}
