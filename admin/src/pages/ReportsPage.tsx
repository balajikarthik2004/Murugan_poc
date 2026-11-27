import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { CalendarClock, Download, FileSpreadsheet, FileText } from 'lucide-react';
import { formatINR, formatNumber } from '@shared/index';
import {
  getAlertHistory,
  getDonations,
  getFootfallHistory,
  getIncidents,
  getTokenHistory,
  getTotalRevenue,
} from '@/lib/services';
import { useAuthStore } from '@/store/authStore';
import { PageTitle } from '@/components/layout';
import {
  Badge,
  Button,
  Input,
  Panel,
  Select,
  StatCard,
  Toggle,
} from '@/components/ui';
import { cn } from '@/lib/cn';

type MetricId = 'footfall' | 'tokens' | 'revenue' | 'alerts' | 'incidents' | 'parking' | 'annadanam';

const METRICS: Array<{ id: MetricId; label: string; description: string }> = [
  { id: 'footfall', label: 'Footfall', description: 'Daily and hourly visitor counts by zone' },
  { id: 'tokens', label: 'Darshan tokens', description: 'Issued, redeemed, cancelled and slot utilisation' },
  { id: 'revenue', label: 'Revenue', description: 'Donations and seva income by purpose and method' },
  { id: 'alerts', label: 'Crowd alerts', description: 'Threshold breaches, levels and resolution times' },
  { id: 'incidents', label: 'Incidents', description: 'Medical, security and facility incidents' },
  { id: 'parking', label: 'Parking', description: 'Occupancy, turnover and overflow activation' },
  { id: 'annadanam', label: 'Annadanam', description: 'Meals planned and served, sponsorship' },
];

const SCHEDULED = [
  { id: 'weekly-committee', name: 'Weekly committee summary', cadence: 'Every Monday 08:00', format: 'PDF', recipients: 5 },
  { id: 'monthly-revenue', name: 'Monthly revenue statement', cadence: '1st of each month', format: 'Excel', recipients: 3 },
  { id: 'festival-debrief', name: 'Festival-day debrief', cadence: 'Day after each major festival', format: 'PDF', recipients: 8 },
];

export default function ReportsPage() {
  const user = useAuthStore((s) => s.user);
  const [selectedMetrics, setSelectedMetrics] = useState<Set<MetricId>>(
    () => new Set<MetricId>(['footfall', 'revenue']),
  );
  const [from, setFrom] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().slice(0, 10);
  });
  const [to, setTo] = useState(() => new Date().toISOString().slice(0, 10));
  const [format, setFormat] = useState<'pdf' | 'excel' | 'csv'>('pdf');
  const [includeCharts, setIncludeCharts] = useState(true);
  const [exports, setExports] = useState<
    Array<{ id: string; name: string; format: string; at: Date; rows: number }>
  >([]);

  const footfall = useMemo(() => getFootfallHistory(30), []);
  const tokens = useMemo(() => getTokenHistory(30), []);
  const donations = useMemo(() => getDonations(), []);
  const alerts = useMemo(() => getAlertHistory(), []);
  const incidents = useMemo(() => getIncidents(), []);

  const totalFootfall = footfall.reduce((sum, p) => sum + p.value, 0);
  const totalTokens = tokens.reduce((sum, p) => sum + p.value, 0);

  const rowEstimate = useMemo(() => {
    let rows = 0;
    if (selectedMetrics.has('footfall')) rows += footfall.length * 7;
    if (selectedMetrics.has('tokens')) rows += totalTokens;
    if (selectedMetrics.has('revenue')) rows += donations.length;
    if (selectedMetrics.has('alerts')) rows += alerts.length;
    if (selectedMetrics.has('incidents')) rows += incidents.length;
    if (selectedMetrics.has('parking')) rows += 624;
    if (selectedMetrics.has('annadanam')) rows += 30;
    return rows;
  }, [selectedMetrics, footfall.length, totalTokens, donations.length, alerts.length, incidents.length]);

  function toggleMetric(id: MetricId) {
    setSelectedMetrics((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function generate() {
    const name = `${[...selectedMetrics].join('-')}_${from}_to_${to}`;
    setExports((prev) => [
      { id: `exp-${Date.now()}`, name, format: format.toUpperCase(), at: new Date(), rows: rowEstimate },
      ...prev,
    ]);
    toast.success(`Report generated — ${formatNumber(rowEstimate)} rows (simulated)`);
  }

  return (
    <>
      <PageTitle
        title="Reports & Export"
        subtitle="Build ad-hoc reports and manage scheduled committee reports"
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Footfall (30d)" value={formatNumber(totalFootfall)} tone="gold" />
        <StatCard label="Tokens (30d)" value={formatNumber(totalTokens)} />
        <StatCard label="Revenue (all time)" value={formatINR(getTotalRevenue())} tone="green" />
        <StatCard label="Scheduled reports" value={SCHEDULED.length} icon={<CalendarClock className="h-4 w-4" />} />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Report builder">
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-2xs font-semibold uppercase tracking-wider text-slate">
                Metrics to include
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {METRICS.map((metric) => {
                  const active = selectedMetrics.has(metric.id);
                  return (
                    <button
                      key={metric.id}
                      type="button"
                      onClick={() => toggleMetric(metric.id)}
                      aria-pressed={active}
                      className={cn(
                        'rounded-md border p-2.5 text-left transition-colors',
                        active
                          ? 'border-temple-gold/60 bg-temple-gold/10'
                          : 'border-admin-border hover:border-temple-gold/40',
                      )}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-ink">{metric.label}</span>
                        {active && <Badge tone="gold">Included</Badge>}
                      </span>
                      <span className="mt-0.5 block text-2xs text-slate">{metric.description}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Input label="From" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
              <Input label="To" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
            </div>

            <Select
              label="Format"
              value={format}
              onChange={(e) => setFormat(e.target.value as typeof format)}
            >
              <option value="pdf">PDF — formatted for the committee</option>
              <option value="excel">Excel — one sheet per metric</option>
              <option value="csv">CSV — raw rows</option>
            </Select>

            <div className="rounded-md border border-admin-border bg-admin-navy/50 p-1">
              <Toggle
                label="Include charts"
                description="Embeds trend charts alongside the tables (PDF and Excel only)"
                checked={includeCharts}
                onChange={() => setIncludeCharts((v) => !v)}
              />
            </div>

            <div className="flex items-center justify-between rounded-md border border-admin-border bg-admin-navy/50 p-3">
              <div>
                <p className="text-2xs uppercase tracking-wider text-slate">Estimated size</p>
                <p className="font-mono text-sm text-ink">
                  {formatNumber(rowEstimate)} rows · {selectedMetrics.size} metrics
                </p>
              </div>
              <Button
                variant="primary"
                disabled={selectedMetrics.size === 0 || from > to}
                leftIcon={
                  format === 'excel' ? (
                    <FileSpreadsheet className="h-3.5 w-3.5" />
                  ) : (
                    <FileText className="h-3.5 w-3.5" />
                  )
                }
                onClick={generate}
              >
                Generate
              </Button>
            </div>

            {from > to && (
              <p className="text-2xs text-temple-crimson">The start date must be before the end date.</p>
            )}
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel title="Scheduled reports" bodyClassName="p-0">
            <ul className="divide-y divide-admin-border/60">
              {SCHEDULED.map((report) => (
                <li key={report.id} className="px-4 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-medium text-ink">{report.name}</span>
                    <Badge tone="blue">{report.format}</Badge>
                  </div>
                  <p className="mt-0.5 text-2xs text-slate">{report.cadence}</p>
                  <p className="font-mono text-2xs text-slate/70">
                    {report.recipients} committee recipients
                  </p>
                </li>
              ))}
            </ul>
            <div className="border-t border-admin-border p-3">
              <Button
                variant="outline"
                fullWidth
                onClick={() => toast.info('Schedule editor opens in the full release')}
              >
                Add scheduled report
              </Button>
            </div>
          </Panel>

          <Panel title="Export history" bodyClassName="p-0">
            {exports.length === 0 ? (
              <p className="px-4 py-6 text-center text-2xs text-slate">
                No exports generated in this session.
              </p>
            ) : (
              <ul className="divide-y divide-admin-border/60">
                {exports.map((exp) => (
                  <li key={exp.id} className="flex items-center gap-2.5 px-4 py-2.5">
                    <Download className="h-3.5 w-3.5 shrink-0 text-temple-gold" aria-hidden />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-mono text-2xs text-ink">{exp.name}</p>
                      <p className="font-mono text-2xs text-slate">
                        {exp.format} · {formatNumber(exp.rows)} rows ·{' '}
                        {exp.at.toLocaleTimeString('en-IN', { hour12: false })}
                      </p>
                    </div>
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() => toast.info('Download is simulated in the prototype')}
                    >
                      Download
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Generated by">
            <p className="text-xs text-ink">{user?.name ?? 'Unknown user'}</p>
            <p className="text-2xs text-slate">
              {user?.department} · reports carry the operator name and timestamp
            </p>
          </Panel>
        </div>
      </div>
    </>
  );
}
