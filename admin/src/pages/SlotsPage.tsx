import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { CalendarPlus, Lock, LockOpen, Sparkles } from 'lucide-react';
import { addDays, slotLabel, type TimeSlot } from '@shared/index';
import { getSlots } from '@/lib/services';
import { PageTitle } from '@/components/layout';
import {
  Badge,
  Button,
  Input,
  Modal,
  Panel,
  ProgressBar,
  Select,
  StatCard,
  Toggle,
} from '@/components/ui';
import { cn } from '@/lib/cn';

export default function SlotsPage() {
  const [date, setDate] = useState(() => new Date());
  const [overrides, setOverrides] = useState<Record<string, Partial<TimeSlot>>>({});
  const [editing, setEditing] = useState<TimeSlot | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [extraSlots, setExtraSlots] = useState<TimeSlot[]>([]);

  const base = useMemo(() => getSlots(date), [date]);

  const slots = useMemo(
    () =>
      [...base, ...extraSlots]
        .map((s) => ({ ...s, ...overrides[s.id] }))
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [base, extraSlots, overrides],
  );

  const dates = useMemo(() => Array.from({ length: 10 }, (_, i) => addDays(new Date(), i)), []);

  const totalCapacity = slots.reduce((sum, s) => sum + (s.isBlocked ? 0 : s.maxCapacity), 0);
  const totalBooked = slots.reduce((sum, s) => sum + s.bookedCount, 0);
  const blocked = slots.filter((s) => s.isBlocked).length;

  function patch(id: string, update: Partial<TimeSlot>) {
    setOverrides((prev) => ({ ...prev, [id]: { ...prev[id], ...update } }));
  }

  function applyFestivalMode(multiplier: number) {
    const next: Record<string, Partial<TimeSlot>> = { ...overrides };
    for (const slot of slots) {
      next[slot.id] = {
        ...next[slot.id],
        maxCapacity: Math.round(slot.maxCapacity * multiplier),
        specialLabel: multiplier > 1 ? 'Festival Special' : slot.specialLabel,
      };
    }
    setOverrides(next);
    setBulkOpen(false);
    toast.success(`Capacity scaled ×${multiplier} across ${slots.length} slots`);
  }

  return (
    <>
      <PageTitle
        title="Slot Management"
        subtitle="Capacity, blocking and festival-day schedules for darshan time slots"
        action={
          <>
            <Button variant="outline" leftIcon={<Sparkles className="h-3.5 w-3.5" />} onClick={() => setBulkOpen(true)}>
              Bulk edit
            </Button>
            <Button variant="primary" leftIcon={<CalendarPlus className="h-3.5 w-3.5" />} onClick={() => setCreateOpen(true)}>
              Add slot
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Slots" value={slots.length} />
        <StatCard label="Total capacity" value={totalCapacity} tone="gold" />
        <StatCard
          label="Booked"
          value={totalBooked}
          tone="green"
          footer={
            <span className="text-2xs text-slate">
              {Math.round((totalBooked / Math.max(1, totalCapacity)) * 100)}% utilised
            </span>
          }
        />
        <StatCard label="Blocked" value={blocked} tone={blocked ? 'crimson' : 'neutral'} />
      </div>

      <Panel
        className="mt-4"
        title="Date"
        bodyClassName="p-3"
      >
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {dates.map((d) => {
            const active = d.toDateString() === date.toDateString();
            return (
              <button
                key={d.toISOString()}
                type="button"
                onClick={() => setDate(d)}
                className={cn(
                  'flex min-w-[4rem] flex-col items-center rounded-md border px-3 py-2 transition-colors',
                  active
                    ? 'border-temple-gold bg-temple-gold/10 text-ink'
                    : 'border-admin-border text-slate hover:border-temple-gold/50 hover:text-ink',
                )}
              >
                <span className="text-2xs uppercase">
                  {d.toLocaleDateString('en-IN', { weekday: 'short' })}
                </span>
                <span className="font-mono text-base font-semibold">{d.getDate()}</span>
                <span className="text-2xs">
                  {d.toLocaleDateString('en-IN', { month: 'short' })}
                </span>
              </button>
            );
          })}
        </div>
      </Panel>

      <Panel className="mt-4" title="Slot configuration" bodyClassName="p-3">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {slots.map((slot) => {
            const pct = Math.round((slot.bookedCount / Math.max(1, slot.maxCapacity)) * 100);
            return (
              <article
                key={slot.id}
                className={cn(
                  'rounded-md border p-3',
                  slot.isBlocked
                    ? 'border-temple-crimson/40 bg-temple-crimson/5 opacity-80'
                    : 'border-admin-border bg-admin-navy/50',
                )}
              >
                <div className="mb-2 flex items-start justify-between gap-2">
                  <span className="font-mono text-2xs font-bold text-ink">{slotLabel(slot)}</span>
                  {slot.isBlocked ? (
                    <Badge tone="crimson">Blocked</Badge>
                  ) : (
                    <Badge tone={pct >= 95 ? 'crimson' : pct >= 80 ? 'saffron' : 'green'}>
                      {pct}%
                    </Badge>
                  )}
                </div>

                {slot.specialLabel && (
                  <Badge tone="gold" className="mb-2">
                    {slot.specialLabel}
                  </Badge>
                )}

                <ProgressBar
                  value={slot.bookedCount}
                  max={slot.maxCapacity}
                  tone={pct >= 95 ? 'crimson' : pct >= 80 ? 'saffron' : 'green'}
                  label={`${slotLabel(slot)} utilisation`}
                />
                <p className="mt-1.5 font-mono text-2xs text-slate">
                  {slot.bookedCount} / {slot.maxCapacity} booked
                </p>

                <div className="mt-2 flex gap-1.5">
                  <Button size="xs" variant="outline" fullWidth onClick={() => setEditing(slot)}>
                    Edit
                  </Button>
                  <Button
                    size="xs"
                    variant={slot.isBlocked ? 'primary' : 'ghost'}
                    aria-label={slot.isBlocked ? 'Unblock slot' : 'Block slot'}
                    onClick={() => {
                      patch(slot.id, { isBlocked: !slot.isBlocked });
                      toast[slot.isBlocked ? 'success' : 'warning'](
                        `${slotLabel(slot)} ${slot.isBlocked ? 'reopened' : 'blocked'}`,
                      );
                    }}
                  >
                    {slot.isBlocked ? (
                      <LockOpen className="h-3.5 w-3.5" aria-hidden />
                    ) : (
                      <Lock className="h-3.5 w-3.5" aria-hidden />
                    )}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </Panel>

      {/* Edit slot */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing ? `Edit ${slotLabel(editing)}` : ''}
      >
        {editing && (
          <SlotForm
            slot={editing}
            onSave={(update) => {
              patch(editing.id, update);
              toast.success(`${slotLabel(editing)} updated`);
              setEditing(null);
            }}
          />
        )}
      </Modal>

      {/* Bulk edit */}
      <Modal open={bulkOpen} onClose={() => setBulkOpen(false)} title="Bulk capacity adjustment">
        <div className="space-y-3">
          <p className="text-xs text-slate">
            Scale capacity across every slot on{' '}
            {date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}. Use festival mode
            ahead of Sashti, Thaipusam and Karthikai Deepam.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={() => applyFestivalMode(1)}>
              Reset (×1)
            </Button>
            <Button variant="outline" onClick={() => applyFestivalMode(1.25)}>
              Busy day (×1.25)
            </Button>
            <Button variant="primary" onClick={() => applyFestivalMode(1.5)}>
              Festival (×1.5)
            </Button>
            <Button variant="danger" onClick={() => applyFestivalMode(2)}>
              Major festival (×2)
            </Button>
          </div>
        </div>
      </Modal>

      {/* Create slot */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Add a time slot">
        <NewSlotForm
          onCreate={(slot) => {
            setExtraSlots((prev) => [...prev, slot]);
            setCreateOpen(false);
            toast.success(`${slotLabel(slot)} added`);
          }}
        />
      </Modal>
    </>
  );
}

function SlotForm({
  slot,
  onSave,
}: {
  slot: TimeSlot;
  onSave: (update: Partial<TimeSlot>) => void;
}) {
  const [capacity, setCapacity] = useState(slot.maxCapacity);
  const [label, setLabel] = useState(slot.specialLabel ?? '');
  const [blocked, setBlocked] = useState(slot.isBlocked);

  return (
    <div className="space-y-4">
      <Input
        label="Capacity"
        type="number"
        min={0}
        value={capacity}
        onChange={(e) => setCapacity(Number(e.target.value))}
        hint={`${slot.bookedCount} already booked — capacity cannot go below this`}
      />
      <Input
        label="Special label"
        placeholder="e.g. VIP Darshan, Festival Special"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
      />
      <div className="rounded-md border border-admin-border bg-admin-navy/50 p-1">
        <Toggle
          label="Block this slot"
          description="Blocked slots stop accepting new bookings"
          checked={blocked}
          onChange={() => setBlocked((v) => !v)}
        />
      </div>
      <Button
        variant="primary"
        fullWidth
        disabled={capacity < slot.bookedCount}
        onClick={() =>
          onSave({
            maxCapacity: capacity,
            specialLabel: label || undefined,
            isBlocked: blocked,
          })
        }
      >
        Save slot
      </Button>
      {capacity < slot.bookedCount && (
        <p className="text-2xs text-temple-crimson">
          Capacity cannot be less than the {slot.bookedCount} tokens already issued.
        </p>
      )}
    </div>
  );
}

function NewSlotForm({ onCreate }: { onCreate: (slot: TimeSlot) => void }) {
  const [start, setStart] = useState('21:00');
  const [end, setEnd] = useState('22:00');
  const [capacity, setCapacity] = useState(250);
  const [label, setLabel] = useState('');

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Input label="Start" type="time" value={start} onChange={(e) => setStart(e.target.value)} />
        <Input label="End" type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
      </div>
      <Input
        label="Capacity"
        type="number"
        min={1}
        value={capacity}
        onChange={(e) => setCapacity(Number(e.target.value))}
      />
      <Select label="Special label" value={label} onChange={(e) => setLabel(e.target.value)}>
        <option value="">None</option>
        <option value="Festival Special">Festival Special</option>
        <option value="VIP Darshan">VIP Darshan</option>
        <option value="Vishwaroopa Darshan">Vishwaroopa Darshan</option>
        <option value="Deeparadhanai">Deeparadhanai</option>
      </Select>
      <Button
        variant="primary"
        fullWidth
        disabled={start >= end}
        onClick={() =>
          onCreate({
            id: `slot-custom-${Date.now()}`,
            startTime: start,
            endTime: end,
            maxCapacity: capacity,
            bookedCount: 0,
            isBlocked: false,
            specialLabel: label || undefined,
          })
        }
      >
        Add slot
      </Button>
      {start >= end && (
        <p className="text-2xs text-temple-crimson">End time must be after the start time.</p>
      )}
    </div>
  );
}
