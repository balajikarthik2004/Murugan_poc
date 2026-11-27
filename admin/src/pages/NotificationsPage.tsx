import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Bell, Send } from 'lucide-react';
import {
  formatNumber,
  type DevoteeNotification,
  type NotificationCategory,
  type NotificationChannel,
} from '@shared/index';
import { getNotifications } from '@/lib/services';
import { PageTitle } from '@/components/layout';
import {
  Badge,
  Button,
  Input,
  Panel,
  Select,
  StatCard,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Textarea,
} from '@/components/ui';

const CATEGORY_TONE: Record<NotificationCategory, 'gold' | 'saffron' | 'green' | 'neutral' | 'crimson'> = {
  festival: 'gold',
  crowd: 'saffron',
  darshan: 'green',
  general: 'neutral',
  emergency: 'crimson',
};

const TEMPLATES = [
  {
    id: 'festival',
    name: 'Festival announcement',
    category: 'festival' as NotificationCategory,
    title: '{{festival}} — extended darshan hours',
    body: 'The temple will remain open from {{open}} to {{close}} on {{date}}. Book your darshan token in advance to avoid the hill-step queue.',
  },
  {
    id: 'crowd',
    name: 'Crowd advisory',
    category: 'crowd' as NotificationCategory,
    title: 'Heavy crowd advisory — {{period}}',
    body: 'Very high crowd expected between {{from}} and {{to}}. Senior citizens may use the priority queue at Gate 2.',
  },
  {
    id: 'parking',
    name: 'Parking advisory',
    category: 'general' as NotificationCategory,
    title: 'Overflow parking in use',
    body: 'The main lots are full. Please follow marshals to the overflow lot on Bagalur Road.',
  },
  {
    id: 'closure',
    name: 'Closure notice',
    category: 'general' as NotificationCategory,
    title: 'Temporary closure — {{date}}',
    body: 'The {{area}} will be closed from {{from}} to {{to}} for {{reason}}. Devotees will be routed via the alternate path.',
  },
  {
    id: 'emergency',
    name: 'Emergency broadcast',
    category: 'emergency' as NotificationCategory,
    title: 'Important safety notice',
    body: 'Please follow the instructions of temple marshals and move calmly towards the nearest marked exit.',
  },
];

export default function NotificationsPage() {
  const seeded = useMemo(() => getNotifications(), []);
  const [sent, setSent] = useState<DevoteeNotification[]>([]);

  const [title, setTitle] = useState('');
  const [titleTA, setTitleTA] = useState('');
  const [body, setBody] = useState('');
  const [bodyTA, setBodyTA] = useState('');
  const [category, setCategory] = useState<NotificationCategory>('general');
  const [channel, setChannel] = useState<NotificationChannel>('push');
  const [scheduleAt, setScheduleAt] = useState('');

  const all = useMemo(() => [...sent, ...seeded], [sent, seeded]);
  const totalDelivered = all.reduce((sum, n) => sum + (n.deliveredCount ?? 0), 0);

  // Rough audience estimate for the prototype's delivery preview.
  const audience = channel === 'push' ? 18500 : channel === 'sms' ? 12400 : 9200;

  function applyTemplate(id: string) {
    const template = TEMPLATES.find((t) => t.id === id);
    if (!template) return;
    setTitle(template.title);
    setBody(template.body);
    setCategory(template.category);
    toast.info(`Template loaded — replace the {{placeholders}} before sending`);
  }

  function send() {
    const notification: DevoteeNotification = {
      id: `notif-live-${Date.now()}`,
      title,
      titleTA: titleTA || title,
      body,
      bodyTA: bodyTA || body,
      category,
      channel,
      sentAt: scheduleAt ? new Date(scheduleAt) : new Date(),
      read: false,
      deliveredCount: audience,
    };
    setSent((prev) => [notification, ...prev]);
    setTitle('');
    setTitleTA('');
    setBody('');
    setBodyTA('');
    setScheduleAt('');
    toast.success(
      scheduleAt
        ? `Scheduled for ${new Date(scheduleAt).toLocaleString('en-IN')} (simulated)`
        : `Sent to ${formatNumber(audience)} devotees (simulated)`,
    );
  }

  const canSend = title.trim().length > 3 && body.trim().length > 10;

  return (
    <>
      <PageTitle
        title="Notification Center"
        subtitle="Compose, schedule and track announcements to devotees"
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Sent this session" value={sent.length} tone="gold" />
        <StatCard label="In delivery log" value={all.length} icon={<Bell className="h-4 w-4" />} />
        <StatCard label="Total delivered" value={formatNumber(totalDelivered)} tone="green" />
        <StatCard label="Templates" value={TEMPLATES.length} />
      </div>

      <Tabs defaultValue="compose" className="mt-4">
        <TabList>
          <Tab value="compose">Compose</Tab>
          <Tab value="templates">Templates</Tab>
          <Tab value="log">Delivery log</Tab>
        </TabList>

        <TabPanel value="compose">
          <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
            <Panel title="New notification">
              <div className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Select
                    label="Category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as NotificationCategory)}
                  >
                    {(['festival', 'crowd', 'darshan', 'general', 'emergency'] as NotificationCategory[]).map(
                      (c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ),
                    )}
                  </Select>
                  <Select
                    label="Channel"
                    value={channel}
                    onChange={(e) => setChannel(e.target.value as NotificationChannel)}
                    hint={`~${formatNumber(audience)} devotees opted in`}
                  >
                    <option value="push">Push notification</option>
                    <option value="sms">SMS</option>
                    <option value="in-app">In-app only</option>
                  </Select>
                </div>

                <Input label="Title (English)" value={title} onChange={(e) => setTitle(e.target.value)} />
                <Input
                  label="Title (Tamil)"
                  value={titleTA}
                  onChange={(e) => setTitleTA(e.target.value)}
                  className="font-tamil"
                  hint="Leave blank to reuse the English title"
                />
                <Textarea label="Body (English)" value={body} onChange={(e) => setBody(e.target.value)} />
                <Textarea
                  label="Body (Tamil)"
                  value={bodyTA}
                  onChange={(e) => setBodyTA(e.target.value)}
                  className="font-tamil"
                />
                <Input
                  label="Schedule for later"
                  type="datetime-local"
                  value={scheduleAt}
                  onChange={(e) => setScheduleAt(e.target.value)}
                  hint="Leave blank to send immediately"
                />

                <Button
                  variant={category === 'emergency' ? 'danger' : 'primary'}
                  fullWidth
                  disabled={!canSend}
                  leftIcon={<Send className="h-3.5 w-3.5" />}
                  onClick={send}
                >
                  {scheduleAt ? 'Schedule notification' : `Send to ${formatNumber(audience)} devotees`}
                </Button>
                <p className="text-2xs text-slate">
                  Prototype — nothing is actually delivered to a device.
                </p>
              </div>
            </Panel>

            {/* Device preview */}
            <Panel title="Preview">
              <div className="mx-auto w-full max-w-[18rem] rounded-[1.6rem] border-4 border-admin-border bg-black p-3">
                <div className="mb-3 h-1 w-12 rounded-full bg-admin-border mx-auto" />
                <div className="rounded-xl bg-admin-surface p-3">
                  <div className="mb-1.5 flex items-center gap-1.5">
                    <span className="grid h-4 w-4 place-items-center rounded bg-temple-gold text-[0.5rem] text-admin-navy">
                      ௐ
                    </span>
                    <span className="text-2xs text-slate">Azhagan Murugan</span>
                    <span className="ml-auto text-2xs text-slate">now</span>
                  </div>
                  <p className="text-xs font-semibold text-ink">
                    {title || 'Notification title'}
                  </p>
                  <p className="mt-0.5 text-2xs text-ink-soft">
                    {body || 'Your message body appears here.'}
                  </p>
                </div>

                {(titleTA || bodyTA) && (
                  <div className="mt-2 rounded-xl bg-admin-surface p-3">
                    <p className="font-tamil text-xs font-semibold text-ink">{titleTA || title}</p>
                    <p className="mt-0.5 font-tamil text-2xs text-ink-soft">{bodyTA || body}</p>
                  </div>
                )}
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-2">
                <Detail label="Channel" value={channel} />
                <Detail label="Audience" value={formatNumber(audience)} />
              </dl>
            </Panel>
          </div>
        </TabPanel>

        <TabPanel value="templates">
          <Panel title="Template library" bodyClassName="p-3">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {TEMPLATES.map((template) => (
                <article
                  key={template.id}
                  className="rounded-md border border-admin-border bg-admin-navy/50 p-3"
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold text-ink">{template.name}</h3>
                    <Badge tone={CATEGORY_TONE[template.category]}>{template.category}</Badge>
                  </div>
                  <p className="text-2xs text-ink-soft">{template.title}</p>
                  <p className="mt-1 line-clamp-3 text-2xs text-slate">{template.body}</p>
                  <Button
                    size="xs"
                    variant="outline"
                    fullWidth
                    className="mt-2"
                    onClick={() => applyTemplate(template.id)}
                  >
                    Use template
                  </Button>
                </article>
              ))}
            </div>
          </Panel>
        </TabPanel>

        <TabPanel value="log">
          <Panel title="Delivery log" bodyClassName="p-0">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Sent</th>
                  <th scope="col">Title</th>
                  <th scope="col">Category</th>
                  <th scope="col">Channel</th>
                  <th scope="col">Delivered</th>
                </tr>
              </thead>
              <tbody>
                {all.map((n) => (
                  <tr key={n.id}>
                    <td className="font-mono text-2xs text-slate">
                      {n.sentAt.toLocaleString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td>
                      <p className="text-2xs text-ink">{n.title}</p>
                      <p className="line-clamp-1 text-2xs text-slate">{n.body}</p>
                    </td>
                    <td>
                      <Badge tone={CATEGORY_TONE[n.category]}>{n.category}</Badge>
                    </td>
                    <td className="font-mono text-2xs uppercase text-slate">{n.channel}</td>
                    <td className="font-mono text-2xs text-ink">
                      {formatNumber(n.deliveredCount ?? 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>
        </TabPanel>
      </Tabs>
    </>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-admin-border bg-admin-navy/50 p-2.5">
      <dt className="text-2xs uppercase tracking-wider text-slate">{label}</dt>
      <dd className="font-mono text-xs capitalize text-ink">{value}</dd>
    </div>
  );
}
