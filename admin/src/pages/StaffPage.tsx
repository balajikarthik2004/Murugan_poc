import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { toast } from 'sonner';
import { Check, Minus, UserCheck } from 'lucide-react';
import type { StaffMember, StaffRole } from '@shared/index';
import { getStaff } from '@/lib/services';
import { ROLE_PERMISSIONS } from '@/store/authStore';
import { PageTitle } from '@/components/layout';
import {
  Badge,
  Button,
  DataTable,
  Drawer,
  Panel,
  Select,
  StatCard,
  Tab,
  TabList,
  TabPanel,
  Tabs,
} from '@/components/ui';
import { cn } from '@/lib/cn';

const ROLE_TONE: Record<StaffRole, 'gold' | 'crimson' | 'green' | 'blue' | 'neutral'> = {
  'super-admin': 'crimson',
  'crowd-officer': 'gold',
  accounts: 'green',
  priest: 'blue',
  volunteer: 'neutral',
};

const SECTIONS = [
  '/crowd',
  '/cctv',
  '/queue',
  '/parking',
  '/events',
  '/donations',
  '/seva',
  '/annadanam',
  '/reports',
  '/settings',
];

const SHIFTS = ['morning', 'evening', 'night', 'off'] as const;

export default function StaffPage() {
  const seeded = useMemo(() => getStaff(), []);
  const [overrides, setOverrides] = useState<Record<string, Partial<StaffMember>>>({});
  const [selected, setSelected] = useState<StaffMember | null>(null);

  const staff = useMemo(
    () => seeded.map((s) => ({ ...s, ...overrides[s.id] })),
    [seeded, overrides],
  );

  const onDuty = staff.filter((s) => s.isOnDuty).length;
  const volunteers = staff.filter((s) => s.role === 'volunteer').length;

  function patch(id: string, update: Partial<StaffMember>) {
    setOverrides((prev) => ({ ...prev, [id]: { ...prev[id], ...update } }));
    setSelected((prev) => (prev && prev.id === id ? { ...prev, ...update } : prev));
  }

  const columns = useMemo<ColumnDef<StaffMember, unknown>[]>(
    () => [
      {
        header: 'ID',
        accessorKey: 'id',
        cell: ({ row }) => (
          <span className="font-mono text-2xs text-temple-gold">{row.original.id}</span>
        ),
      },
      { header: 'Name', accessorKey: 'name' },
      {
        header: 'Role',
        accessorKey: 'role',
        cell: ({ row }) => <Badge tone={ROLE_TONE[row.original.role]}>{row.original.role}</Badge>,
      },
      { header: 'Department', accessorKey: 'department' },
      {
        header: 'Shift',
        accessorKey: 'shift',
        cell: ({ row }) => (
          <Select
            value={row.original.shift}
            onChange={(e) => {
              patch(row.original.id, { shift: e.target.value as StaffMember['shift'] });
              toast.success(`${row.original.name} moved to ${e.target.value} shift`);
            }}
            aria-label={`Shift for ${row.original.name}`}
            className="min-w-[7rem]"
          >
            {SHIFTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        ),
      },
      {
        header: 'Phone',
        accessorKey: 'phone',
        cell: ({ row }) => (
          <span className="font-mono text-2xs text-slate">{row.original.phone}</span>
        ),
      },
      {
        header: 'On duty',
        accessorKey: 'isOnDuty',
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => patch(row.original.id, { isOnDuty: !row.original.isOnDuty })}
            aria-pressed={row.original.isOnDuty}
            className={cn(
              'rounded px-2 py-0.5 text-2xs font-semibold',
              row.original.isOnDuty
                ? 'bg-temple-green/20 text-temple-green'
                : 'bg-slate/15 text-slate',
            )}
          >
            {row.original.isOnDuty ? 'On duty' : 'Off'}
          </button>
        ),
      },
      {
        header: '',
        id: 'actions',
        cell: ({ row }) => (
          <Button size="xs" variant="ghost" onClick={() => setSelected(row.original)}>
            View
          </Button>
        ),
      },
    ],
    [],
  );

  return (
    <>
      <PageTitle
        title="Staff & Volunteers"
        subtitle="Directory, shift roster, attendance and role permissions"
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total on roll" value={staff.length} />
        <StatCard
          label="On duty now"
          value={onDuty}
          tone="green"
          icon={<UserCheck className="h-4 w-4" />}
        />
        <StatCard label="Volunteers" value={volunteers} tone="gold" />
        <StatCard label="Departments" value={new Set(staff.map((s) => s.department)).size} />
      </div>

      <Tabs defaultValue="directory" className="mt-4">
        <TabList>
          <Tab value="directory">Directory</Tab>
          <Tab value="roster">Shift roster</Tab>
          <Tab value="permissions">Role permissions</Tab>
        </TabList>

        <TabPanel value="directory">
          <Panel>
            <DataTable
              data={staff}
              columns={columns}
              searchPlaceholder="Search name, role or department"
              exportName="staff-directory"
              pageSize={14}
            />
          </Panel>
        </TabPanel>

        <TabPanel value="roster">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SHIFTS.map((shift) => {
              const list = staff.filter((s) => s.shift === shift);
              return (
                <Panel
                  key={shift}
                  title={
                    <span className="flex items-center gap-2">
                      <span className="text-sm font-semibold capitalize text-ink">{shift}</span>
                      <Badge tone={shift === 'off' ? 'neutral' : 'gold'}>{list.length}</Badge>
                    </span>
                  }
                  bodyClassName="p-2"
                >
                  <ul className="max-h-[26rem] space-y-1 overflow-y-auto">
                    {list.map((member) => (
                      <li key={member.id}>
                        <button
                          type="button"
                          onClick={() => setSelected(member)}
                          className="flex w-full items-center gap-2 rounded border border-admin-border px-2 py-1.5 text-left transition-colors hover:border-temple-gold/40"
                        >
                          <span
                            className={cn(
                              'h-1.5 w-1.5 shrink-0 rounded-full',
                              member.isOnDuty ? 'bg-temple-green' : 'bg-slate',
                            )}
                            aria-hidden
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-2xs text-ink">{member.name}</span>
                            <span className="block truncate text-2xs text-slate">
                              {member.department}
                            </span>
                          </span>
                        </button>
                      </li>
                    ))}
                    {list.length === 0 && (
                      <li className="px-2 py-4 text-center text-2xs text-slate">Nobody rostered</li>
                    )}
                  </ul>
                </Panel>
              );
            })}
          </div>
        </TabPanel>

        <TabPanel value="permissions">
          <Panel title="Role permission matrix" bodyClassName="p-0">
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Role</th>
                    {SECTIONS.map((section) => (
                      <th key={section} scope="col" className="text-center">
                        {section.replace('/', '')}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(Object.keys(ROLE_PERMISSIONS) as StaffRole[]).map((role) => (
                    <tr key={role}>
                      <td>
                        <Badge tone={ROLE_TONE[role]}>{role}</Badge>
                      </td>
                      {SECTIONS.map((section) => {
                        const allowed = ROLE_PERMISSIONS[role];
                        const can =
                          allowed.includes('*') || allowed.some((p) => section.startsWith(p));
                        return (
                          <td key={section} className="text-center">
                            {can ? (
                              <Check className="mx-auto h-3.5 w-3.5 text-temple-green" aria-label="Allowed" />
                            ) : (
                              <Minus className="mx-auto h-3.5 w-3.5 text-slate/50" aria-label="Not allowed" />
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="px-4 py-3 text-2xs text-slate">
              Roles drive sidebar visibility in this prototype. Production will enforce the same
              matrix server-side.
            </p>
          </Panel>
        </TabPanel>
      </Tabs>

      <Drawer open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.name ?? ''}>
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge tone={ROLE_TONE[selected.role]}>{selected.role}</Badge>
              <Badge tone={selected.isOnDuty ? 'green' : 'neutral'}>
                {selected.isOnDuty ? 'On duty' : 'Off duty'}
              </Badge>
              <Badge tone="blue">{selected.shift} shift</Badge>
            </div>

            <dl className="grid grid-cols-2 gap-2">
              <Detail label="Staff ID" value={selected.id} />
              <Detail label="Department" value={selected.department} />
              <Detail label="Phone" value={selected.phone} />
              <Detail
                label="Joined"
                value={selected.joinedAt.toLocaleDateString('en-IN', {
                  month: 'short',
                  year: 'numeric',
                })}
              />
            </dl>

            <Detail label="Email" value={selected.email} />

            <Select
              label="Shift"
              value={selected.shift}
              onChange={(e) =>
                patch(selected.id, { shift: e.target.value as StaffMember['shift'] })
              }
            >
              {SHIFTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>

            <Button
              variant={selected.isOnDuty ? 'outline' : 'primary'}
              fullWidth
              onClick={() => {
                patch(selected.id, { isOnDuty: !selected.isOnDuty });
                toast.success(
                  `${selected.name} marked ${selected.isOnDuty ? 'off duty' : 'on duty'}`,
                );
              }}
            >
              {selected.isOnDuty ? 'Mark off duty' : 'Mark on duty'}
            </Button>

            {/* Attendance strip */}
            <div>
              <p className="mb-2 text-2xs uppercase tracking-wider text-slate">
                Attendance — last 14 days
              </p>
              <div className="flex flex-wrap gap-1">
                {Array.from({ length: 14 }, (_, i) => {
                  // Deterministic from the staff id so the strip is stable.
                  const present = (selected.id.charCodeAt(6) + i * 7) % 9 !== 0;
                  const day = new Date();
                  day.setDate(day.getDate() - (13 - i));
                  return (
                    <span
                      key={i}
                      title={`${day.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} — ${present ? 'Present' : 'Absent'}`}
                      className={cn(
                        'h-5 w-5 rounded-sm',
                        present ? 'bg-temple-green/60' : 'bg-temple-crimson/50',
                      )}
                    />
                  );
                })}
              </div>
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
      <dd className="break-words font-mono text-xs text-ink">{value}</dd>
    </div>
  );
}
