import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { toast } from 'sonner';
import { Check, X } from 'lucide-react';
import {
  PRIESTS,
  SEVAS,
  formatINR,
  formatINRCompact,
  maskPhone,
  type SevaBooking,
  type SevaDefinition,
  type SevaStatus,
} from '@shared/index';
import { getPendingSevaApprovals, getSevaBookings } from '@/lib/services';
import { PageTitle } from '@/components/layout';
import {
  Badge,
  Button,
  DataTable,
  EmptyState,
  Input,
  Modal,
  Panel,
  Select,
  StatCard,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Toggle,
} from '@/components/ui';

const STATUS_TONE: Record<SevaStatus, 'gold' | 'green' | 'crimson' | 'blue'> = {
  pending: 'gold',
  confirmed: 'blue',
  completed: 'green',
  cancelled: 'crimson',
};

export default function SevaPage() {
  const seeded = useMemo(() => getSevaBookings(), []);
  const pendingSeed = useMemo(() => getPendingSevaApprovals(), []);

  const [statusOverrides, setStatusOverrides] = useState<Record<string, Partial<SevaBooking>>>({});
  const [sevaConfig, setSevaConfig] = useState<SevaDefinition[]>(() => [...SEVAS]);
  const [editing, setEditing] = useState<SevaDefinition | null>(null);

  const bookings = useMemo(
    () => seeded.map((b) => ({ ...b, ...statusOverrides[b.id] })),
    [seeded, statusOverrides],
  );

  const pending = bookings.filter((b) => b.status === 'pending');
  const today = bookings.filter(
    (b) => b.date.toDateString() === new Date().toDateString(),
  );
  const revenue = bookings
    .filter((b) => b.status !== 'cancelled')
    .reduce((sum, b) => sum + b.amount, 0);

  function decide(booking: SevaBooking, status: SevaStatus) {
    setStatusOverrides((prev) => ({ ...prev, [booking.id]: { status } }));
    toast[status === 'cancelled' ? 'warning' : 'success'](
      `${booking.sevaType} for ${booking.devotee.name} — ${status}`,
    );
  }

  function assignPriest(booking: SevaBooking, priest: string) {
    setStatusOverrides((prev) => ({
      ...prev,
      [booking.id]: { ...prev[booking.id], priestAssigned: priest || undefined },
    }));
    toast.success(`${priest || 'No priest'} assigned`);
  }

  const columns = useMemo<ColumnDef<SevaBooking, unknown>[]>(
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
            {row.original.date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}{' '}
            {row.original.timeSlot}
          </span>
        ),
      },
      { header: 'Seva', accessorKey: 'sevaType' },
      {
        header: 'Devotee',
        id: 'devotee',
        accessorFn: (row) => row.devotee.name,
        cell: ({ row }) => (
          <div>
            <p className="text-2xs text-ink">{row.original.devotee.name}</p>
            <p className="font-mono text-2xs text-slate">{maskPhone(row.original.devotee.phone)}</p>
          </div>
        ),
      },
      {
        header: 'Gothram / Nakshatram',
        id: 'lineage',
        accessorFn: (row) => `${row.devotee.gothram ?? ''} ${row.devotee.nakshatram ?? ''}`,
        cell: ({ row }) => (
          <span className="text-2xs text-slate">
            {row.original.devotee.gothram ?? '—'} / {row.original.devotee.nakshatram ?? '—'}
          </span>
        ),
      },
      {
        header: 'Priest',
        accessorKey: 'priestAssigned',
        cell: ({ row }) => (
          <Select
            value={row.original.priestAssigned ?? ''}
            onChange={(e) => assignPriest(row.original, e.target.value)}
            aria-label={`Assign priest for ${row.original.receiptNumber}`}
            className="min-w-[11rem]"
          >
            <option value="">Unassigned</option>
            {PRIESTS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </Select>
        ),
      },
      {
        header: 'Amount',
        accessorKey: 'amount',
        cell: ({ row }) => (
          <span className="font-mono text-2xs text-ink">{formatINR(row.original.amount)}</span>
        ),
      },
      {
        header: 'Status',
        accessorKey: 'status',
        cell: ({ row }) => (
          <Badge tone={STATUS_TONE[row.original.status]}>{row.original.status}</Badge>
        ),
      },
    ],
    [],
  );

  return (
    <>
      <PageTitle
        title="Seva Manager"
        subtitle="Seva catalogue, pricing, priest assignment and booking approvals"
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Bookings" value={bookings.length} />
        <StatCard
          label="Pending approval"
          value={pending.length}
          tone={pending.length ? 'gold' : 'green'}
        />
        <StatCard label="Scheduled today" value={today.length} tone="blue" />
        <StatCard label="Seva revenue" value={formatINRCompact(revenue)} tone="green" />
      </div>

      <Tabs defaultValue="approvals" className="mt-4">
        <TabList>
          <Tab value="approvals">Approvals ({pending.length})</Tab>
          <Tab value="today">Today's schedule ({today.length})</Tab>
          <Tab value="bookings">All bookings</Tab>
          <Tab value="catalogue">Seva catalogue</Tab>
        </TabList>

        <TabPanel value="approvals">
          <Panel bodyClassName="p-3">
            {pending.length === 0 ? (
              <EmptyState title="Nothing awaiting approval" body="All seva bookings are confirmed." />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {pending.map((booking) => (
                  <article
                    key={booking.id}
                    className="rounded-md border border-temple-gold/30 bg-temple-gold/5 p-3"
                  >
                    <div className="mb-1 flex items-start justify-between gap-2">
                      <h3 className="text-xs font-semibold text-ink">{booking.sevaType}</h3>
                      <span className="font-mono text-2xs text-temple-gold">
                        {formatINR(booking.amount)}
                      </span>
                    </div>
                    <p className="text-2xs text-ink-soft">{booking.devotee.name}</p>
                    <p className="font-mono text-2xs text-slate">
                      {booking.date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}{' '}
                      · {booking.timeSlot}
                    </p>
                    {booking.devotee.nakshatram && (
                      <p className="mt-1 text-2xs text-slate">
                        {booking.devotee.gothram ?? '—'} · {booking.devotee.nakshatram}
                      </p>
                    )}
                    <div className="mt-2 flex gap-1.5">
                      <Button
                        size="xs"
                        variant="primary"
                        fullWidth
                        leftIcon={<Check className="h-3 w-3" />}
                        onClick={() => decide(booking, 'confirmed')}
                      >
                        Approve
                      </Button>
                      <Button
                        size="xs"
                        variant="ghost"
                        aria-label="Reject booking"
                        onClick={() => decide(booking, 'cancelled')}
                      >
                        <X className="h-3.5 w-3.5" aria-hidden />
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            )}
            {pendingSeed.length > pending.length && (
              <p className="mt-3 text-2xs text-slate">
                {pendingSeed.length - pending.length} decided in this session.
              </p>
            )}
          </Panel>
        </TabPanel>

        <TabPanel value="today">
          <Panel bodyClassName="p-0">
            {today.length === 0 ? (
              <div className="p-4">
                <EmptyState title="No sevas scheduled today" />
              </div>
            ) : (
              <ul className="divide-y divide-admin-border/60">
                {[...today]
                  .sort((a, b) => a.timeSlot.localeCompare(b.timeSlot))
                  .map((booking) => (
                    <li key={booking.id} className="flex items-center gap-3 px-4 py-2.5">
                      <span className="w-14 shrink-0 font-mono text-xs text-temple-gold">
                        {booking.timeSlot}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs text-ink">{booking.sevaType}</p>
                        <p className="truncate text-2xs text-slate">
                          {booking.devotee.name}
                          {booking.devotee.nakshatram ? ` · ${booking.devotee.nakshatram}` : ''}
                        </p>
                      </div>
                      <span className="hidden text-2xs text-slate sm:block">
                        {booking.priestAssigned ?? 'Priest unassigned'}
                      </span>
                      <Badge tone={STATUS_TONE[booking.status]}>{booking.status}</Badge>
                    </li>
                  ))}
              </ul>
            )}
          </Panel>
        </TabPanel>

        <TabPanel value="bookings">
          <Panel>
            <DataTable
              data={bookings}
              columns={columns}
              searchPlaceholder="Search seva, devotee or receipt"
              exportName="seva-bookings"
              pageSize={12}
            />
          </Panel>
        </TabPanel>

        <TabPanel value="catalogue">
          <Panel bodyClassName="p-3">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {sevaConfig.map((seva) => (
                <article
                  key={seva.id}
                  className="rounded-md border border-admin-border bg-admin-navy/50 p-3"
                >
                  <div className="mb-1 flex items-start justify-between gap-2">
                    <h3 className="text-xs font-semibold text-ink">{seva.name}</h3>
                    <Badge tone={seva.isActive ? 'green' : 'neutral'}>
                      {seva.isActive ? 'Active' : 'Paused'}
                    </Badge>
                  </div>
                  <p className="font-tamil text-2xs text-slate">{seva.nameTA}</p>
                  <p className="mt-1.5 line-clamp-2 text-2xs text-slate">{seva.description}</p>
                  <dl className="mt-2 grid grid-cols-3 gap-1.5 font-mono text-2xs">
                    <div>
                      <dt className="text-slate">Price</dt>
                      <dd className="text-temple-gold">{formatINR(seva.amount)}</dd>
                    </div>
                    <div>
                      <dt className="text-slate">Mins</dt>
                      <dd className="text-ink">{seva.durationMin || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-slate">Per day</dt>
                      <dd className="text-ink">{seva.dailyCapacity}</dd>
                    </div>
                  </dl>
                  <Button
                    size="xs"
                    variant="outline"
                    fullWidth
                    className="mt-2"
                    onClick={() => setEditing(seva)}
                  >
                    Edit
                  </Button>
                </article>
              ))}
            </div>
          </Panel>
        </TabPanel>
      </Tabs>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Edit — ${editing?.name ?? ''}`}
      >
        {editing && (
          <SevaConfigForm
            seva={editing}
            onSave={(update) => {
              setSevaConfig((prev) =>
                prev.map((s) => (s.id === editing.id ? { ...s, ...update } : s)),
              );
              toast.success(`${editing.name} updated`);
              setEditing(null);
            }}
          />
        )}
      </Modal>
    </>
  );
}

function SevaConfigForm({
  seva,
  onSave,
}: {
  seva: SevaDefinition;
  onSave: (update: Partial<SevaDefinition>) => void;
}) {
  const [amount, setAmount] = useState(seva.amount);
  const [duration, setDuration] = useState(seva.durationMin);
  const [capacity, setCapacity] = useState(seva.dailyCapacity);
  const [active, setActive] = useState(seva.isActive);

  return (
    <div className="space-y-4">
      <Input
        label="Price (₹)"
        type="number"
        min={0}
        value={amount}
        onChange={(e) => setAmount(Number(e.target.value))}
      />
      <Input
        label="Duration (minutes)"
        type="number"
        min={0}
        value={duration}
        onChange={(e) => setDuration(Number(e.target.value))}
      />
      <Input
        label="Daily capacity"
        type="number"
        min={0}
        value={capacity}
        onChange={(e) => setCapacity(Number(e.target.value))}
      />
      <div className="rounded-md border border-admin-border bg-admin-navy/50 p-1">
        <Toggle
          label="Available for booking"
          description="Pausing hides this seva from the devotee portal"
          checked={active}
          onChange={() => setActive((v) => !v)}
        />
      </div>
      <Button
        variant="primary"
        fullWidth
        onClick={() =>
          onSave({ amount, durationMin: duration, dailyCapacity: capacity, isActive: active })
        }
      >
        Save changes
      </Button>
    </div>
  );
}
