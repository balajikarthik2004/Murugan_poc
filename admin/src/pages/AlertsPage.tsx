import { useMemo } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { toast } from 'sonner';
import { CheckCircle2, TriangleAlert } from 'lucide-react';
import type { CrowdAlert } from '@shared/index';
import { getAlertHistory } from '@/lib/services';
import { useCrowdStore } from '@/store/crowdStore';
import { useAuthStore } from '@/store/authStore';
import { useLiveCrowd } from '@/hooks';
import { PageTitle } from '@/components/layout';
import { Badge, Button, DataTable, EmptyState, LiveDot, Panel, StatCard } from '@/components/ui';
import { cn } from '@/lib/cn';

export default function AlertsPage() {
  useLiveCrowd();
  const liveAlerts = useCrowdStore((s) => s.liveAlerts);
  const resolveAlert = useCrowdStore((s) => s.resolveAlert);
  const user = useAuthStore((s) => s.user);
  const resolvedSeeded = useCrowdStore((s) => s.resolvedSeeded);
  const acknowledge = useCrowdStore((s) => s.acknowledge);

  const seeded = useMemo(() => getAlertHistory(), []);

  const all = useMemo(
    () =>
      [...liveAlerts, ...seeded].map((a) =>
        resolvedSeeded.has(a.id) ? { ...a, resolvedAt: new Date(), resolvedBy: user?.name } : a,
      ),
    [liveAlerts, seeded, resolvedSeeded, user],
  );

  const active = all.filter((a) => !a.resolvedAt);
  const red = active.filter((a) => a.level === 'red').length;

  function resolve(alert: CrowdAlert) {
    if (liveAlerts.some((a) => a.id === alert.id)) {
      resolveAlert(alert.id, user?.name ?? 'Crowd Control Desk');
    } else {
      acknowledge(alert.id);
    }
    toast.success(`Alert resolved — ${alert.zoneName}`);
  }

  const columns = useMemo<ColumnDef<CrowdAlert, unknown>[]>(
    () => [
      {
        header: 'Time',
        accessorKey: 'triggeredAt',
        cell: ({ row }) => (
          <span className="font-mono text-2xs text-ink-soft">
            {row.original.triggeredAt.toLocaleString('en-IN', {
              day: '2-digit',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        ),
      },
      { header: 'Zone', accessorKey: 'zoneName' },
      {
        header: 'Level',
        accessorKey: 'level',
        cell: ({ row }) => (
          <Badge
            tone={
              row.original.level === 'red'
                ? 'crimson'
                : row.original.level === 'orange'
                  ? 'saffron'
                  : 'gold'
            }
          >
            {row.original.level}
          </Badge>
        ),
      },
      {
        header: 'Occupancy',
        accessorKey: 'occupancyPct',
        cell: ({ row }) => (
          <span className="font-mono text-2xs text-ink">{row.original.occupancyPct}%</span>
        ),
      },
      { header: 'Message', accessorKey: 'message' },
      {
        header: 'Auto action',
        accessorKey: 'autoAction',
        cell: ({ row }) => (
          <span className="text-2xs text-slate">{row.original.autoAction ?? '—'}</span>
        ),
      },
      {
        header: 'Status',
        id: 'status',
        cell: ({ row }) =>
          row.original.resolvedAt ? (
            <Badge tone="green">Resolved</Badge>
          ) : (
            <Button size="xs" variant="outline" onClick={() => resolve(row.original)}>
              Resolve
            </Button>
          ),
      },
    ],
    // `resolve` is stable enough for the prototype's purposes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [liveAlerts, user],
  );

  return (
    <>
      <PageTitle
        title="Crowd Alerts"
        subtitle="Threshold breaches across all zones, live and historical"
        action={<LiveDot />}
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Active alerts"
          value={active.length}
          tone={active.length > 0 ? 'saffron' : 'green'}
          icon={<TriangleAlert className="h-4 w-4" />}
        />
        <StatCard label="Critical (red)" value={red} tone={red > 0 ? 'crimson' : 'neutral'} />
        <StatCard label="Last 7 days" value={seeded.length} />
        <StatCard
          label="Resolved"
          value={all.filter((a) => a.resolvedAt).length}
          tone="green"
          icon={<CheckCircle2 className="h-4 w-4" />}
        />
      </div>

      {/* Active alert cards */}
      <Panel className="mt-4" title="Active now" bodyClassName="p-3">
        {active.length === 0 ? (
          <EmptyState
            title="No active alerts"
            body="Every zone is within its configured thresholds."
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {active.map((alert) => (
              <article
                key={alert.id}
                className={cn(
                  'rounded-md border-l-4 border border-admin-border bg-admin-navy/50 p-3',
                  alert.level === 'red'
                    ? 'border-l-temple-crimson'
                    : alert.level === 'orange'
                      ? 'border-l-temple-saffron'
                      : 'border-l-temple-gold',
                )}
              >
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-ink">{alert.zoneName}</h3>
                  <Badge
                    tone={
                      alert.level === 'red'
                        ? 'crimson'
                        : alert.level === 'orange'
                          ? 'saffron'
                          : 'gold'
                    }
                  >
                    {alert.occupancyPct}%
                  </Badge>
                </div>
                <p className="text-2xs text-slate">{alert.message}</p>
                <p className="mt-1.5 font-mono text-2xs text-slate/70">
                  {alert.triggeredAt.toLocaleTimeString('en-IN', { hour12: false })}
                </p>
                {alert.autoAction && (
                  <p className="mt-1.5 rounded bg-admin-accent/50 px-2 py-1 text-2xs text-sky-300">
                    {alert.autoAction}
                  </p>
                )}
                <Button
                  size="xs"
                  variant="outline"
                  fullWidth
                  className="mt-2"
                  onClick={() => resolve(alert)}
                >
                  Mark resolved
                </Button>
              </article>
            ))}
          </div>
        )}
      </Panel>

      <Panel className="mt-4" title="Alert history">
        <DataTable
          data={all}
          columns={columns}
          searchPlaceholder="Search alerts"
          exportName="crowd-alerts"
        />
      </Panel>
    </>
  );
}
