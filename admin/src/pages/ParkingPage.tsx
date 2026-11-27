import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import { Bus, Car, Bike, TriangleAlert } from 'lucide-react';
import {
  PARKING_CONFIG,
  formatNumber,
  type ParkingSlot,
  type ParkingZone,
  type VehicleLogEntry,
} from '@shared/index';
import {
  getNeedsOverflow,
  getParkingCurve,
  getParkingSlots,
  getParkingSummary,
  getVehicleLog,
} from '@/lib/services';
import { useLiveCrowd } from '@/hooks';
import { PageTitle } from '@/components/layout';
import {
  Badge,
  Button,
  CHART,
  DataTable,
  LiveDot,
  Panel,
  ProgressBar,
  StatCard,
  Tab,
  TabList,
  TabPanel,
  Tabs,
} from '@/components/ui';
import { cn } from '@/lib/cn';

const ZONE_ICON: Record<ParkingZone, typeof Car> = {
  'two-wheeler': Bike,
  car: Car,
  bus: Bus,
};

const SLOT_TONE: Record<ParkingSlot['status'], string> = {
  available: 'bg-temple-green/25 border-temple-green/40',
  occupied: 'bg-temple-crimson/30 border-temple-crimson/50',
  reserved: 'bg-temple-gold/25 border-temple-gold/40',
  blocked: 'bg-slate/20 border-slate/30',
};

export default function ParkingPage() {
  const { snapshot } = useLiveCrowd();
  const summary = useMemo(() => getParkingSummary(snapshot.takenAt), [snapshot.takenAt]);
  const slots = useMemo(() => getParkingSlots(snapshot.takenAt), [snapshot.takenAt]);
  const curve = useMemo(() => getParkingCurve(), []);
  const log = useMemo(() => getVehicleLog(new Date(), 80), []);
  const needsOverflow = useMemo(() => getNeedsOverflow(snapshot.takenAt), [snapshot.takenAt]);

  const [overflowOpen, setOverflowOpen] = useState(false);

  const totalSlots = summary.reduce((sum, z) => sum + z.total, 0);
  const totalOccupied = summary.reduce((sum, z) => sum + z.occupied, 0);
  const totalFree = summary.reduce((sum, z) => sum + z.available, 0);

  const columns = useMemo<ColumnDef<VehicleLogEntry, unknown>[]>(
    () => [
      {
        header: 'Vehicle',
        accessorKey: 'vehicleNumber',
        cell: ({ row }) => (
          <span className="font-mono text-2xs font-semibold text-ink">
            {row.original.vehicleNumber}
          </span>
        ),
      },
      {
        header: 'Zone',
        accessorKey: 'zone',
        cell: ({ row }) => <Badge tone="blue">{PARKING_CONFIG[row.original.zone].label}</Badge>,
      },
      {
        header: 'Slot',
        accessorKey: 'slotNumber',
        cell: ({ row }) => (
          <span className="font-mono text-2xs text-temple-gold">{row.original.slotNumber}</span>
        ),
      },
      {
        header: 'Entry',
        accessorKey: 'entryTime',
        cell: ({ row }) => (
          <span className="font-mono text-2xs text-slate">
            {row.original.entryTime.toLocaleTimeString('en-IN', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        ),
      },
      {
        header: 'Exit',
        accessorKey: 'exitTime',
        cell: ({ row }) =>
          row.original.exitTime ? (
            <span className="font-mono text-2xs text-slate">
              {row.original.exitTime.toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          ) : (
            <Badge tone="green">On site</Badge>
          ),
      },
      {
        header: 'Duration',
        id: 'duration',
        cell: ({ row }) => {
          const end = row.original.exitTime ?? new Date();
          const mins = Math.max(0, Math.round((end.getTime() - row.original.entryTime.getTime()) / 60000));
          return <span className="font-mono text-2xs text-ink">{mins}m</span>;
        },
      },
    ],
    [],
  );

  return (
    <>
      <PageTitle
        title="Parking Management"
        subtitle="Live occupancy, vehicle log and overflow control"
        action={
          <>
            <LiveDot />
            <Button
              variant={overflowOpen ? 'danger' : needsOverflow ? 'primary' : 'outline'}
              leftIcon={<TriangleAlert className="h-3.5 w-3.5" />}
              onClick={() => {
                setOverflowOpen((v) => !v);
                toast[overflowOpen ? 'info' : 'success'](
                  overflowOpen
                    ? 'Overflow lot closed'
                    : 'Overflow lot opened — 180 additional spaces on Bagalur Road',
                );
              }}
            >
              {overflowOpen ? 'Close overflow lot' : 'Open overflow lot'}
            </Button>
          </>
        }
      />

      {needsOverflow && !overflowOpen && (
        <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-temple-saffron/40 bg-temple-saffron/10 p-3">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-temple-saffron" aria-hidden />
          <div>
            <p className="text-xs font-semibold text-temple-saffron">Main lots nearly full</p>
            <p className="text-2xs text-ink-soft">
              Open the overflow lot and divert arriving vehicles before the entry road backs up onto
              Bagalur Road.
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Occupancy"
          value={Math.round((totalOccupied / totalSlots) * 100)}
          unit="%"
          tone={totalOccupied / totalSlots > 0.9 ? 'crimson' : 'gold'}
        />
        <StatCard label="Free spaces" value={formatNumber(totalFree)} tone="green" />
        <StatCard label="Total capacity" value={formatNumber(totalSlots)} />
        <StatCard
          label="Overflow lot"
          value={overflowOpen ? 'OPEN' : 'CLOSED'}
          tone={overflowOpen ? 'green' : 'neutral'}
          footer={overflowOpen ? <span className="text-2xs text-slate">+180 spaces</span> : undefined}
        />
      </div>

      {/* Zone summary */}
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {summary.map((zone) => {
          const Icon = ZONE_ICON[zone.zone];
          return (
            <Panel key={zone.zone} bodyClassName="p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-temple-gold" aria-hidden />
                  <span className="text-xs font-semibold text-ink">{zone.label}</span>
                </div>
                <Badge
                  tone={zone.occupancyPct > 90 ? 'crimson' : zone.occupancyPct > 70 ? 'saffron' : 'green'}
                >
                  {zone.occupancyPct}%
                </Badge>
              </div>
              <p className="font-tamil text-2xs text-slate">{zone.labelTA}</p>
              <ProgressBar
                value={zone.occupied}
                max={zone.total}
                tone={zone.occupancyPct > 90 ? 'crimson' : zone.occupancyPct > 70 ? 'saffron' : 'green'}
                className="mt-2"
                label={`${zone.label} occupancy`}
              />
              <dl className="mt-2 grid grid-cols-4 gap-1 font-mono text-2xs">
                <Mini label="Free" value={zone.available} tone="text-temple-green" />
                <Mini label="Used" value={zone.occupied} tone="text-temple-crimson" />
                <Mini label="Resv" value={zone.reserved} tone="text-temple-gold" />
                <Mini label="Blocked" value={zone.blocked} tone="text-slate" />
              </dl>
            </Panel>
          );
        })}
      </div>

      <Tabs defaultValue="map" className="mt-4">
        <TabList>
          <Tab value="map">Lot map</Tab>
          <Tab value="trend">Occupancy trend</Tab>
          <Tab value="log">Vehicle log</Tab>
        </TabList>

        <TabPanel value="map">
          <Panel bodyClassName="p-3">
            <div className="mb-3 flex flex-wrap gap-3">
              {(
                [
                  ['available', 'Available'],
                  ['occupied', 'Occupied'],
                  ['reserved', 'Reserved'],
                  ['blocked', 'Blocked'],
                ] as const
              ).map(([status, label]) => (
                <span key={status} className="flex items-center gap-1.5 text-2xs text-slate">
                  <span className={cn('h-3 w-3 rounded-sm border', SLOT_TONE[status])} aria-hidden />
                  {label}
                </span>
              ))}
            </div>

            <div className="space-y-4">
              {(Object.keys(PARKING_CONFIG) as ParkingZone[]).map((zone) => {
                const zoneSlots = slots.filter((s) => s.zone === zone);
                return (
                  <div key={zone}>
                    <p className="mb-1.5 text-2xs font-semibold uppercase tracking-wider text-slate">
                      {PARKING_CONFIG[zone].label} — {zoneSlots.length} spaces
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {zoneSlots.map((slot) => (
                        <span
                          key={slot.id}
                          title={`${slot.slotNumber}${slot.vehicleNumber ? ` · ${slot.vehicleNumber}` : ''} · ${slot.status}`}
                          className={cn(
                            'h-4 w-4 rounded-sm border transition-colors',
                            zone === 'bus' && 'h-5 w-10',
                            zone === 'car' && 'h-5 w-6',
                            SLOT_TONE[slot.status],
                          )}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>
        </TabPanel>

        <TabPanel value="trend">
          <Panel title="Occupancy through the day">
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={curve} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="twFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={CHART.gold} stopOpacity={0.4} />
                      <stop offset="100%" stopColor={CHART.gold} stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="carFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={CHART.blue} stopOpacity={0.35} />
                      <stop offset="100%" stopColor={CHART.blue} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: CHART.axis }} tickLine={false} axisLine={false} />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 10, fill: CHART.axis }}
                    tickLine={false}
                    axisLine={false}
                    unit="%"
                  />
                  <Tooltip contentStyle={CHART.tooltip} formatter={(v: number) => [`${v}%`, '']} />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke={CHART.gold}
                    strokeWidth={2}
                    fill="url(#twFill)"
                    name="Two-wheeler"
                  />
                  <Area
                    type="monotone"
                    dataKey="secondary"
                    stroke={CHART.blue}
                    strokeWidth={2}
                    fill="url(#carFill)"
                    name="Car"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </TabPanel>

        <TabPanel value="log">
          <Panel title="Vehicle entry / exit log">
            <DataTable
              data={log}
              columns={columns}
              searchPlaceholder="Search vehicle or slot"
              exportName="vehicle-log"
              pageSize={14}
            />
          </Panel>
        </TabPanel>
      </Tabs>
    </>
  );
}

function Mini({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div>
      <dt className="text-slate">{label}</dt>
      <dd className={cn('font-semibold', tone)}>{value}</dd>
    </div>
  );
}
