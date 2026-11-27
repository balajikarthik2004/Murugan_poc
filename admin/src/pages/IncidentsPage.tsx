import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import {
  RESPONSE_TEAMS,
  ZONE_SEED,
  type Incident,
  type IncidentStatus,
  type IncidentType,
} from '@shared/index';
import { createIncident, getIncidents } from '@/lib/services';
import { useAuthStore } from '@/store/authStore';
import { PageTitle } from '@/components/layout';
import {
  Badge,
  Button,
  DataTable,
  Drawer,
  Modal,
  Panel,
  Select,
  StatCard,
  Textarea,
} from '@/components/ui';

const TYPE_TONE: Record<IncidentType, 'crimson' | 'saffron' | 'gold' | 'neutral' | 'blue'> = {
  medical: 'crimson',
  'crowd-surge': 'crimson',
  fire: 'crimson',
  theft: 'saffron',
  'lost-person': 'gold',
  other: 'neutral',
};

const STATUS_TONE: Record<IncidentStatus, 'crimson' | 'saffron' | 'green'> = {
  open: 'crimson',
  responding: 'saffron',
  resolved: 'green',
};

interface FormValues {
  type: IncidentType;
  zoneId: string;
  description: string;
}

export default function IncidentsPage() {
  const user = useAuthStore((s) => s.user);
  const seeded = useMemo(() => getIncidents(), []);
  const [extra, setExtra] = useState<Incident[]>([]);
  const [overrides, setOverrides] = useState<Record<string, Partial<Incident>>>({});
  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<Incident | null>(null);

  const all = useMemo(
    () => [...extra, ...seeded].map((i) => ({ ...i, ...overrides[i.id] })),
    [extra, seeded, overrides],
  );

  const open = all.filter((i) => i.status === 'open').length;
  const responding = all.filter((i) => i.status === 'responding').length;

  const form = useForm<FormValues>({
    defaultValues: { type: 'medical', zoneId: ZONE_SEED[0].id, description: '' },
  });

  function onCreate(values: FormValues) {
    const incident = createIncident({
      ...values,
      reportedBy: user?.name ?? 'Control Desk',
    });
    setExtra((prev) => [incident, ...prev]);
    setCreateOpen(false);
    form.reset();
    toast.success(`Incident ${incident.id} logged`);
  }

  function update(id: string, patch: Partial<Incident>) {
    setOverrides((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));
    setSelected((prev) => (prev && prev.id === id ? { ...prev, ...patch } : prev));
  }

  const columns = useMemo<ColumnDef<Incident, unknown>[]>(
    () => [
      {
        header: 'ID',
        accessorKey: 'id',
        cell: ({ row }) => (
          <span className="font-mono text-2xs text-temple-gold">{row.original.id}</span>
        ),
      },
      {
        header: 'Reported',
        accessorKey: 'reportedAt',
        cell: ({ row }) => (
          <span className="font-mono text-2xs text-ink-soft">
            {row.original.reportedAt.toLocaleString('en-IN', {
              day: '2-digit',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        ),
      },
      {
        header: 'Type',
        accessorKey: 'type',
        cell: ({ row }) => <Badge tone={TYPE_TONE[row.original.type]}>{row.original.type}</Badge>,
      },
      {
        header: 'Zone',
        accessorKey: 'zoneId',
        cell: ({ row }) => (
          <span className="text-2xs">
            {ZONE_SEED.find((z) => z.id === row.original.zoneId)?.name ?? row.original.zoneId}
          </span>
        ),
      },
      { header: 'Description', accessorKey: 'description' },
      {
        header: 'Team',
        accessorKey: 'assignedTeam',
        cell: ({ row }) => (
          <span className="text-2xs text-slate">{row.original.assignedTeam ?? 'Unassigned'}</span>
        ),
      },
      {
        header: 'Status',
        accessorKey: 'status',
        cell: ({ row }) => (
          <Badge tone={STATUS_TONE[row.original.status]}>{row.original.status}</Badge>
        ),
      },
      {
        header: '',
        id: 'actions',
        cell: ({ row }) => (
          <Button size="xs" variant="ghost" onClick={() => setSelected(row.original)}>
            Open
          </Button>
        ),
      },
    ],
    [],
  );

  return (
    <>
      <PageTitle
        title="Incident Log"
        subtitle="Medical, crowd, security and facility incidents across the hill"
        action={
          <Button variant="primary" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={() => setCreateOpen(true)}>
            Log incident
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Open" value={open} tone={open > 0 ? 'crimson' : 'green'} />
        <StatCard label="Responding" value={responding} tone="saffron" />
        <StatCard label="Resolved" value={all.filter((i) => i.status === 'resolved').length} tone="green" />
        <StatCard label="Total logged" value={all.length} />
      </div>

      <Panel className="mt-4" title="All incidents">
        <DataTable
          data={all}
          columns={columns}
          searchPlaceholder="Search incidents"
          exportName="incidents"
        />
      </Panel>

      {/* Create */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Log a new incident">
        <form onSubmit={form.handleSubmit(onCreate)} className="space-y-4">
          <Select label="Incident type" {...form.register('type')}>
            {(['medical', 'crowd-surge', 'lost-person', 'theft', 'fire', 'other'] as IncidentType[]).map(
              (type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ),
            )}
          </Select>

          <Select label="Zone" {...form.register('zoneId')}>
            {ZONE_SEED.map((zone) => (
              <option key={zone.id} value={zone.id}>
                {zone.name}
              </option>
            ))}
          </Select>

          <Textarea
            label="Description"
            placeholder="What happened, and where exactly?"
            {...form.register('description', { required: true })}
          />

          <div className="flex gap-2">
            <Button variant="ghost" fullWidth onClick={() => setCreateOpen(false)} type="button">
              Cancel
            </Button>
            <Button variant="primary" fullWidth type="submit">
              Log incident
            </Button>
          </div>
        </form>
      </Modal>

      {/* Detail */}
      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Incident ${selected.id}` : ''}
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge tone={TYPE_TONE[selected.type]}>{selected.type}</Badge>
              <Badge tone={STATUS_TONE[selected.status]}>{selected.status}</Badge>
            </div>

            <p className="rounded-md border border-admin-border bg-admin-navy/50 p-3 text-xs text-ink">
              {selected.description}
            </p>

            <dl className="grid grid-cols-2 gap-2">
              <Detail
                label="Zone"
                value={ZONE_SEED.find((z) => z.id === selected.zoneId)?.name ?? selected.zoneId}
              />
              <Detail label="Reported by" value={selected.reportedBy} />
              <Detail
                label="Reported at"
                value={selected.reportedAt.toLocaleString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              />
              <Detail
                label="Resolved at"
                value={
                  selected.resolvedAt
                    ? selected.resolvedAt.toLocaleTimeString('en-IN', { hour12: false })
                    : '—'
                }
              />
            </dl>

            <Select
              label="Assign response team"
              value={selected.assignedTeam ?? ''}
              onChange={(e) => {
                update(selected.id, {
                  assignedTeam: e.target.value || undefined,
                  status: e.target.value && selected.status === 'open' ? 'responding' : selected.status,
                });
                toast.success(`${e.target.value || 'Team'} assigned to ${selected.id}`);
              }}
            >
              <option value="">Unassigned</option>
              {RESPONSE_TEAMS.map((team) => (
                <option key={team} value={team}>
                  {team}
                </option>
              ))}
            </Select>

            <div className="flex gap-2">
              <Button
                variant="outline"
                fullWidth
                disabled={selected.status === 'responding'}
                onClick={() => {
                  update(selected.id, { status: 'responding' });
                  toast.info(`${selected.id} marked as responding`);
                }}
              >
                Responding
              </Button>
              <Button
                variant="primary"
                fullWidth
                disabled={selected.status === 'resolved'}
                onClick={() => {
                  update(selected.id, { status: 'resolved', resolvedAt: new Date() });
                  toast.success(`${selected.id} resolved`);
                }}
              >
                Resolve
              </Button>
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
      <dd className="text-xs text-ink">{value}</dd>
    </div>
  );
}
