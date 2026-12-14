import {Link} from 'react-router-dom'
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { CalendarPlus, ChevronLeft, ChevronRight, Users } from 'lucide-react';
import {
  daysBetween,
  type EventType,
  type ExpectedCrowd,
  type TempleEvent,
} from '@shared/index';
import { getEvents } from '@/lib/services';
import { PageTitle } from '@/components/layout';
import {
  Badge,
  Button,
  Drawer,
  Input,
  Modal,
  Panel,
  ProgressBar,
  Select,
  StatCard,
  Textarea,
} from '@/components/ui';
import { cn } from '@/lib/cn';

const CROWD_TONE: Record<ExpectedCrowd, 'green' | 'gold' | 'saffron' | 'crimson'> = {
  normal: 'green',
  high: 'gold',
  'very-high': 'saffron',
  extreme: 'crimson',
};

const TYPE_TONE: Record<EventType, 'crimson' | 'gold' | 'green' | 'saffron' | 'neutral'> = {
  festival: 'crimson',
  'special-pooja': 'gold',
  annadanam: 'green',
  cultural: 'saffron',
  maintenance: 'neutral',
};

export default function EventsPage() {
  const seeded = useMemo(() => getEvents(), []);
  const [extra, setExtra] = useState<TempleEvent[]>([]);
  const [overrides, setOverrides] = useState<Record<string, Partial<TempleEvent>>>({});
  const [month, setMonth] = useState(() => new Date());
  const [selected, setSelected] = useState<TempleEvent | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const events = useMemo(
    () =>
      [...extra, ...seeded]
        .map((e) => ({ ...e, ...overrides[e.id] }))
        .sort((a, b) => a.date.getTime() - b.date.getTime()),
    [extra, seeded, overrides],
  );

  const upcoming = events.filter((e) => (e.endDate ?? e.date) >= new Date());
  const needingVolunteers = upcoming.filter(
    (e) => (e.volunteersNeeded ?? 0) > (e.volunteersAssigned ?? 0),
  );
  const extremeCount = upcoming.filter((e) => e.expectedCrowd === 'extreme').length;

  const monthDays = useMemo(() => buildMonthGrid(month), [month]);

  return (
    <>
      <PageTitle
        title="Event Manager"
        subtitle="Festival calendar, special timings, volunteer assignment and crowd multipliers"
        action={
          <Button
            variant="primary"
            leftIcon={<CalendarPlus className="h-3.5 w-3.5" />}
            onClick={() => setCreateOpen(true)}
          >
            New event
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Upcoming events" value={upcoming.length} />
        <StatCard label="Extreme crowd days" value={extremeCount} tone="crimson" />
        <StatCard
          label="Needing volunteers"
          value={needingVolunteers.length}
          tone={needingVolunteers.length ? 'saffron' : 'green'}
          icon={<Users className="h-4 w-4" />}
        />
        <StatCard label="Next event" value={upcoming[0] ? `${daysBetween(new Date(), upcoming[0].date)}d` : '—'} tone="gold" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.3fr_1fr]">
        {/* Calendar */}
        <Panel
          title={month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
          action={
            <div className="flex gap-1">
              <Button
                size="xs"
                variant="outline"
                aria-label="Previous month"
                onClick={() => setMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))}
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden />
              </Button>
              <Button size="xs" variant="outline" onClick={() => setMonth(new Date())}>
                Today
              </Button>
              <Button
                size="xs"
                variant="outline"
                aria-label="Next month"
                onClick={() => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))}
              >
                <ChevronRight className="h-3.5 w-3.5" aria-hidden />
              </Button>
            </div>
          }
          bodyClassName="p-3"
        >
          <div className="grid grid-cols-7 gap-1 text-center">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <span key={`${d}-${i}`} className="py-1 text-2xs font-semibold uppercase text-slate">
                {d}
              </span>
            ))}
            {monthDays.map(({ date, inMonth }) => {
              const dayEvents = events.filter(
                (e) =>
                  e.date.toDateString() === date.toDateString() ||
                  (e.endDate && date >= e.date && date <= e.endDate),
              );
              const isToday = date.toDateString() === new Date().toDateString();
              return (
                <button
                  key={date.toISOString()}
                  type="button"
                  onClick={() => dayEvents[0] && setSelected(dayEvents[0])}
                  className={cn(
                    'flex min-h-[3.4rem] flex-col items-center gap-0.5 rounded border p-1 transition-colors',
                    inMonth ? 'border-admin-border' : 'border-transparent opacity-35',
                    isToday && 'border-temple-gold',
                    dayEvents.length > 0 && 'bg-admin-accent/40 hover:bg-admin-accent',
                  )}
                >
                  <span
                    className={cn(
                      'font-mono text-2xs',
                      isToday ? 'font-bold text-temple-gold' : 'text-ink-soft',
                    )}
                  >
                    {date.getDate()}
                  </span>
                  {dayEvents.slice(0, 2).map((e) => (
                    <span
                      key={e.id}
                      className={cn(
                        'w-full truncate rounded px-0.5 text-[0.55rem] leading-tight',
                        e.expectedCrowd === 'extreme'
                          ? 'bg-temple-crimson/30 text-temple-crimson'
                          : e.expectedCrowd === 'very-high'
                            ? 'bg-temple-saffron/25 text-temple-saffron'
                            : 'bg-temple-gold/20 text-temple-gold',
                      )}
                    >
                      {e.name}
                    </span>
                  ))}
                </button>
              );
            })}
          </div>
        </Panel>

        {/* Upcoming list */}
        <Panel title="Upcoming" bodyClassName="p-0">
          <ul className="max-h-[32rem] divide-y divide-admin-border/60 overflow-y-auto">
            {upcoming.map((event) => (
              <li key={event.id}>
                <button
                  type="button"
                  onClick={() => setSelected(event)}
                  className="w-full px-4 py-3 text-left transition-colors hover:bg-admin-hover"
                >
                  <div className="mb-1 flex items-start justify-between gap-2">
                    <span className="text-xs font-medium text-ink">{event.name}</span>
                    <Badge tone={CROWD_TONE[event.expectedCrowd]}>{event.expectedCrowd}</Badge>
                  </div>
                  <p className="font-mono text-2xs text-slate">
                    {event.date.toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}{' '}
                    · in {daysBetween(new Date(), event.date)}d · ×{event.crowdMultiplier}
                  </p>
                  {typeof event.volunteersNeeded === 'number' && (
                    <div className="mt-1.5">
                      <ProgressBar
                        value={event.volunteersAssigned ?? 0}
                        max={event.volunteersNeeded}
                        tone={
                          (event.volunteersAssigned ?? 0) >= event.volunteersNeeded
                            ? 'green'
                            : 'saffron'
                        }
                        label={`${event.name} volunteers`}
                      />
                      <p className="mt-0.5 font-mono text-2xs text-slate">
                        {event.volunteersAssigned ?? 0}/{event.volunteersNeeded} volunteers
                      </p>
                    </div>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      {/* Detail drawer */}
      <Drawer open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.name ?? ''}>
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge tone={TYPE_TONE[selected.type]}>{selected.type}</Badge>
              <Badge tone={CROWD_TONE[selected.expectedCrowd]}>{selected.expectedCrowd}</Badge>
              <Badge tone="gold">×{selected.crowdMultiplier} crowd</Badge>
            </div>

            <Link className="solid inline-block" to="/campaigns" state={{festival:selected}}>Plan campaign</Link>
            <p className="text-xs leading-relaxed text-ink-soft">{selected.description}</p>
            <p className="font-tamil text-xs leading-relaxed text-slate">{selected.descriptionTA}</p>

            <dl className="grid grid-cols-2 gap-2">
              <Detail
                label="Date"
                value={selected.date.toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              />
              <Detail
                label="Ends"
                value={
                  selected.endDate
                    ? selected.endDate.toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                      })
                    : 'Same day'
                }
              />
              {selected.specialTimings && (
                <Detail
                  label="Special timings"
                  value={`${selected.specialTimings.open} – ${selected.specialTimings.close}`}
                />
              )}
              <Detail label="Tamil name" value={selected.nameTA} />
            </dl>

            {typeof selected.volunteersNeeded === 'number' && (
              <div className="rounded-md border border-admin-border bg-admin-navy/50 p-3">
                <p className="mb-2 text-2xs uppercase tracking-wider text-slate">
                  Volunteer assignment
                </p>
                <ProgressBar
                  value={selected.volunteersAssigned ?? 0}
                  max={selected.volunteersNeeded}
                  tone={
                    (selected.volunteersAssigned ?? 0) >= selected.volunteersNeeded
                      ? 'green'
                      : 'saffron'
                  }
                />
                <p className="mt-1.5 font-mono text-2xs text-ink">
                  {selected.volunteersAssigned ?? 0} of {selected.volunteersNeeded} assigned
                </p>
                <div className="mt-2 flex gap-2">
                  {[10, 25, 50].map((n) => (
                    <Button
                      key={n}
                      size="xs"
                      variant="outline"
                      onClick={() => {
                        const next = Math.min(
                          selected.volunteersNeeded!,
                          (selected.volunteersAssigned ?? 0) + n,
                        );
                        setOverrides((prev) => ({
                          ...prev,
                          [selected.id]: { ...prev[selected.id], volunteersAssigned: next },
                        }));
                        setSelected({ ...selected, volunteersAssigned: next });
                        toast.success(`${n} volunteers assigned to ${selected.name}`);
                      }}
                    >
                      +{n}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-md border border-admin-border bg-admin-navy/50 p-3">
              <label className="block">
                <span className="mb-1 flex items-center justify-between text-2xs uppercase tracking-wider text-slate">
                  Crowd multiplier
                  <span className="font-mono text-sm text-ink">×{selected.crowdMultiplier}</span>
                </span>
                <input
                  type="range"
                  min={0.5}
                  max={4}
                  step={0.1}
                  value={selected.crowdMultiplier}
                  onChange={(e) => {
                    const value = Number(e.target.value);
                    setOverrides((prev) => ({
                      ...prev,
                      [selected.id]: { ...prev[selected.id], crowdMultiplier: value },
                    }));
                    setSelected({ ...selected, crowdMultiplier: value });
                  }}
                  className="w-full accent-temple-gold"
                />
              </label>
              <p className="mt-1 text-2xs text-slate">
                Drives slot capacity and the crowd forecast for this day.
              </p>
            </div>
          </div>
        )}
      </Drawer>

      {/* Create event */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create event">
        <CreateEventForm
          onCreate={(event) => {
            setExtra((prev) => [event, ...prev]);
            setCreateOpen(false);
            toast.success(`${event.name} added to the calendar`);
          }}
        />
      </Modal>
    </>
  );
}

function CreateEventForm({ onCreate }: { onCreate: (event: TempleEvent) => void }) {
  const [name, setName] = useState('');
  const [nameTA, setNameTA] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [type, setType] = useState<EventType>('festival');
  const [crowd, setCrowd] = useState<ExpectedCrowd>('high');
  const [description, setDescription] = useState('');
  const [volunteers, setVolunteers] = useState(50);

  const multiplier = { normal: 1, high: 1.6, 'very-high': 2.3, extreme: 3.1 }[crowd];

  return (
    <div className="space-y-3">
      <Input label="Event name" value={name} onChange={(e) => setName(e.target.value)} />
      <Input
        label="Tamil name"
        value={nameTA}
        onChange={(e) => setNameTA(e.target.value)}
        className="font-tamil"
      />
      <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      <Select label="Type" value={type} onChange={(e) => setType(e.target.value as EventType)}>
        {(['festival', 'special-pooja', 'annadanam', 'cultural', 'maintenance'] as EventType[]).map(
          (t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ),
        )}
      </Select>
      <Select
        label="Expected crowd"
        value={crowd}
        onChange={(e) => setCrowd(e.target.value as ExpectedCrowd)}
        hint={`Crowd multiplier ×${multiplier}`}
      >
        {(['normal', 'high', 'very-high', 'extreme'] as ExpectedCrowd[]).map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </Select>
      <Input
        label="Volunteers needed"
        type="number"
        min={0}
        value={volunteers}
        onChange={(e) => setVolunteers(Number(e.target.value))}
      />
      <Textarea
        label="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <Button
        variant="primary"
        fullWidth
        disabled={!name || !date}
        onClick={() =>
          onCreate({
            id: `evt-custom-${Date.now()}`,
            name,
            nameTA: nameTA || name,
            nameHI: name,
            date: new Date(`${date}T05:30:00`),
            type,
            description,
            descriptionTA: description,
            expectedCrowd: crowd,
            crowdMultiplier: multiplier,
            imageUrl: '/images/events/default.jpg',
            volunteersNeeded: volunteers,
            volunteersAssigned: 0,
          })
        }
      >
        Create event
      </Button>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-admin-border bg-admin-navy/50 p-2.5">
      <dt className="text-2xs uppercase tracking-wider text-slate">{label}</dt>
      <dd className="text-xs text-ink">{value}</dd>
    </div>
  );
}

/** Six-week grid covering the given month, padded with neighbouring days. */
function buildMonthGrid(month: Date): Array<{ date: Date; inMonth: boolean }> {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const start = new Date(first);
  start.setDate(first.getDate() - first.getDay());

  return Array.from({ length: 42 }, (_, i) => {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    return { date, inMonth: date.getMonth() === month.getMonth() };
  });
}
