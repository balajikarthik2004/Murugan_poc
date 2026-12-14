import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import { Wrench } from 'lucide-react';
import { ZONE_SEED, type Camera } from '@shared/index';
import { getCameraUptime, getCameras } from '@/lib/services';
import { PageTitle } from '@/components/layout';
import {
  Badge,
  Button,
  CHART,
  DataTable,
  Modal,
  Panel,
  ProgressBar,
  Select,
  StatCard,
} from '@/components/ui';

export default function CameraHealthPage() {
  const cameras = useMemo(() => getCameras(), []);
  const uptime = useMemo(() => getCameraUptime(), []);
  const [maintenanceFor, setMaintenanceFor] = useState<Camera | null>(null);

  const online = cameras.filter((c) => c.status === 'online');
  const offline = cameras.filter((c) => c.status === 'offline');
  const maintenance = cameras.filter((c) => c.status === 'maintenance');
  const avgUptime =
    cameras.reduce((sum, c) => sum + c.uptimePct, 0) / Math.max(1, cameras.length);

  const columns = useMemo<ColumnDef<Camera, unknown>[]>(
    () => [
      {
        header: 'Camera',
        accessorKey: 'id',
        cell: ({ row }) => (
          <span className="font-mono text-2xs font-bold text-temple-gold">{row.original.id}</span>
        ),
      },
      {
        header: 'Location',
        accessorKey: 'label',
        cell: ({ row }) => (
          <span className="text-2xs">{row.original.label.replace(`${row.original.id} `, '')}</span>
        ),
      },
      {
        header: 'Zone',
        accessorKey: 'zoneId',
        cell: ({ row }) => (
          <span className="text-2xs text-slate">
            {ZONE_SEED.find((z) => z.id === row.original.zoneId)?.name ?? row.original.zoneId}
          </span>
        ),
      },
      {
        header: 'Type',
        accessorKey: 'type',
        cell: ({ row }) => <Badge tone="blue">{row.original.type}</Badge>,
      },
      {
        header: 'Status',
        accessorKey: 'status',
        cell: ({ row }) => (
          <Badge
            tone={
              row.original.status === 'online'
                ? 'green'
                : row.original.status === 'maintenance'
                  ? 'saffron'
                  : 'crimson'
            }
          >
            {row.original.status}
          </Badge>
        ),
      },
      {
        header: 'Signal',
        accessorKey: 'signalQuality',
        cell: ({ row }) => (
          <div className="flex min-w-[6rem] items-center gap-2">
            <ProgressBar
              value={row.original.signalQuality}
              tone={
                row.original.signalQuality > 85
                  ? 'green'
                  : row.original.signalQuality > 70
                    ? 'saffron'
                    : 'crimson'
              }
              className="flex-1"
              label={`${row.original.id} signal`}
            />
            <span className="w-8 font-mono text-2xs text-ink">{row.original.signalQuality}%</span>
          </div>
        ),
      },
      {
        header: 'Uptime',
        accessorKey: 'uptimePct',
        cell: ({ row }) => (
          <span className="font-mono text-2xs text-ink">{row.original.uptimePct.toFixed(1)}%</span>
        ),
      },
      {
        header: 'Last ping',
        accessorKey: 'lastPing',
        cell: ({ row }) => (
          <span className="font-mono text-2xs text-slate">
            {row.original.lastPing.toLocaleTimeString('en-IN', { hour12: false })}
          </span>
        ),
      },
      {
        header: '',
        id: 'actions',
        cell: ({ row }) => (
          <Button size="xs" variant="ghost" onClick={() => setMaintenanceFor(row.original)}>
            Schedule
          </Button>
        ),
      },
    ],
    [],
  );

  return (
    <>
      <PageTitle
        title="Camera Health"
        subtitle={`Signal quality, uptime and maintenance across all ${cameras.length} cameras`}
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Online" value={online.length} tone="green" />
        <StatCard label="Offline" value={offline.length} tone={offline.length ? 'crimson' : 'neutral'} />
        <StatCard
          label="Maintenance"
          value={maintenance.length}
          tone={maintenance.length ? 'saffron' : 'neutral'}
        />
        <StatCard label="Fleet uptime" value={avgUptime.toFixed(1)} unit="%" tone="gold" />
      </div>

      {(offline.length > 0 || maintenance.length > 0) && (
        <Panel className="mt-4" title="Needs attention" bodyClassName="p-3">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[...offline, ...maintenance].map((camera) => (
              <article
                key={camera.id}
                className="rounded-md border border-temple-crimson/30 bg-temple-crimson/5 p-3"
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="font-mono text-2xs font-bold text-ink">{camera.id}</span>
                  <Badge tone={camera.status === 'offline' ? 'crimson' : 'saffron'}>
                    {camera.status}
                  </Badge>
                </div>
                <p className="text-2xs text-slate">
                  {camera.label.replace(`${camera.id} `, '')}
                </p>
                <p className="mt-1 font-mono text-2xs text-slate/70">
                  Uptime {camera.uptimePct.toFixed(1)}% · last seen{' '}
                  {camera.lastPing.toLocaleTimeString('en-IN', { hour12: false })}
                </p>
                <Button
                  size="xs"
                  variant="outline"
                  fullWidth
                  className="mt-2"
                  leftIcon={<Wrench className="h-3 w-3" />}
                  onClick={() => setMaintenanceFor(camera)}
                >
                  Schedule maintenance
                </Button>
              </article>
            ))}
          </div>
        </Panel>
      )}

      <Panel className="mt-4" title="Uptime by camera (last 30 days)">
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={uptime} margin={{ top: 4, right: 8, left: -22, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 9, fill: CHART.axis }}
                tickLine={false}
                axisLine={false}
                angle={-35}
                textAnchor="end"
                height={50}
              />
              <YAxis
                domain={[80, 100]}
                tick={{ fontSize: 10, fill: CHART.axis }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip contentStyle={CHART.tooltip} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
              <Bar dataKey="value" name="Uptime %" radius={[2, 2, 0, 0]}>
                {uptime.map((point) => (
                  <Cell
                    key={point.label}
                    fill={
                      point.value >= 99
                        ? CHART.green
                        : point.value >= 95
                          ? CHART.gold
                          : CHART.crimson
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <Panel className="mt-4" title="Camera inventory">
        <DataTable
          data={cameras}
          columns={columns}
          searchPlaceholder="Search cameras"
          exportName="camera-health"
          pageSize={cameras.length}
        />
      </Panel>

      <Modal
        open={Boolean(maintenanceFor)}
        onClose={() => setMaintenanceFor(null)}
        title={`Schedule maintenance — ${maintenanceFor?.id ?? ''}`}
      >
        <div className="space-y-4">
          <p className="text-xs text-slate">
            {maintenanceFor?.label}. Scheduling takes the camera off the live grid for the window
            you choose.
          </p>
          <Select label="Window">
            <option>Tonight, 22:00 – 04:00 (temple closed)</option>
            <option>Tomorrow, 13:00 – 15:30 (afternoon break)</option>
            <option>Next maintenance day</option>
          </Select>
          <Select label="Assign to">
            <option>IT &amp; CCTV team</option>
            <option>External vendor — Hosur Systems</option>
          </Select>
          <div className="flex gap-2">
            <Button variant="ghost" fullWidth onClick={() => setMaintenanceFor(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              fullWidth
              onClick={() => {
                toast.success(`Maintenance scheduled for ${maintenanceFor?.id}`);
                setMaintenanceFor(null);
              }}
            >
              Schedule
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
