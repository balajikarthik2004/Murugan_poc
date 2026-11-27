import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { TEMPLE, ZONE_SEED } from '@shared/index';
import { getCameras, getStaff } from '@/lib/services';
import { DEMO_ACCOUNTS, useAuthStore } from '@/store/authStore';
import { useCrowdStore } from '@/store/crowdStore';
import { PageTitle } from '@/components/layout';
import {
  Badge,
  Button,
  Input,
  Panel,
  Select,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Toggle,
} from '@/components/ui';
import { cn } from '@/lib/cn';

const AUDIT_LOG = [
  { at: '09:42', user: 'R. Thirumurugan', action: 'Opened Gate 2 after morning rush' },
  { at: '09:18', user: 'S. Anbarasu', action: 'Raised Hilltop Steps red threshold to 92%' },
  { at: '08:55', user: 'System', action: 'Auto-alert: Queue Corridor crossed 85%' },
  { at: '08:30', user: 'K. Vijayalakshmi', action: 'Generated 80G batch — 94 certificates' },
  { at: '07:12', user: 'S. Anbarasu', action: 'Scheduled maintenance for CAM-07' },
  { at: '06:40', user: 'System', action: 'Daily slot capacities published' },
];

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const thresholds = useCrowdStore((s) => s.thresholds);
  const setThresholds = useCrowdStore((s) => s.setThresholds);

  const cameras = useMemo(() => getCameras(), []);
  const staff = useMemo(() => getStaff(), []);

  const [defaultCapacity, setDefaultCapacity] = useState(400);
  const [slotMinutes, setSlotMinutes] = useState(60);
  const [autoActions, setAutoActions] = useState(true);
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [defaultLanguage, setDefaultLanguage] = useState('ta');
  const [tickSeconds, setTickSeconds] = useState(3);

  const isSuperAdmin = user?.role === 'super-admin';

  return (
    <>
      <PageTitle
        title="System Settings"
        subtitle="Thresholds, cameras, slots, language and access control"
        action={<Badge tone={isSuperAdmin ? 'crimson' : 'neutral'}>{user?.role}</Badge>}
      />

      <Tabs defaultValue="thresholds">
        <TabList>
          <Tab value="thresholds">Alert thresholds</Tab>
          <Tab value="cameras">Cameras</Tab>
          <Tab value="slots">Slot defaults</Tab>
          <Tab value="general">General</Tab>
          <Tab value="users">Users</Tab>
          <Tab value="audit">Audit log</Tab>
        </TabList>

        <TabPanel value="thresholds">
          <Panel title="Per-zone alert thresholds" bodyClassName="p-0">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Zone</th>
                  <th scope="col">Capacity</th>
                  <th scope="col">Yellow</th>
                  <th scope="col">Orange</th>
                  <th scope="col">Red</th>
                  <th scope="col">Gate control</th>
                </tr>
              </thead>
              <tbody>
                {ZONE_SEED.map((zone) => {
                  const t = thresholds[zone.id] ?? zone.thresholds;
                  return (
                    <tr key={zone.id}>
                      <td className="text-ink">{zone.name}</td>
                      <td className="font-mono">{zone.maxCapacity}</td>
                      {(['yellow', 'orange', 'red'] as const).map((level) => (
                        <td key={level}>
                          <input
                            type="number"
                            min={10}
                            max={100}
                            value={Math.round(t[level] * 100)}
                            onChange={(e) => {
                              const value = Number(e.target.value) / 100;
                              setThresholds(zone.id, { ...t, [level]: value });
                            }}
                            aria-label={`${zone.name} ${level} threshold`}
                            className={cn(
                              'w-16 rounded border border-admin-border bg-admin-navy px-2 py-1 font-mono text-2xs text-ink',
                              level === 'yellow' && 'border-temple-gold/40',
                              level === 'orange' && 'border-temple-saffron/40',
                              level === 'red' && 'border-temple-crimson/40',
                            )}
                          />
                        </td>
                      ))}
                      <td>
                        {zone.isGateControlled ? (
                          <Badge tone="green">Enabled</Badge>
                        ) : (
                          <span className="text-slate">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="border-t border-admin-border p-3">
              <Toggle
                label="Trigger automatic actions on red"
                description="PA announcement and marshal dispatch when a zone hits its red threshold"
                checked={autoActions}
                onChange={() => setAutoActions((v) => !v)}
              />
              <Toggle
                label="Audible alert on the control-room screen"
                checked={soundAlerts}
                onChange={() => setSoundAlerts((v) => !v)}
              />
            </div>
          </Panel>
        </TabPanel>

        <TabPanel value="cameras">
          <Panel title="Camera configuration" bodyClassName="p-0">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Camera</th>
                  <th scope="col">Zone</th>
                  <th scope="col">Type</th>
                  <th scope="col">Feed URL</th>
                  <th scope="col">Recording</th>
                </tr>
              </thead>
              <tbody>
                {cameras.map((camera) => (
                  <tr key={camera.id}>
                    <td className="font-mono text-temple-gold">{camera.id}</td>
                    <td>{ZONE_SEED.find((z) => z.id === camera.zoneId)?.name}</td>
                    <td>
                      <Badge tone="blue">{camera.type}</Badge>
                    </td>
                    <td className="font-mono text-2xs text-slate">{camera.feedUrl}</td>
                    <td>
                      <Badge tone={camera.isRecording ? 'crimson' : 'neutral'}>
                        {camera.isRecording ? 'REC' : 'Off'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="px-4 py-3 text-2xs text-slate">
              Feed URLs point at placeholder paths in this prototype. In production these become RTSP
              or HLS endpoints from the NVR.
            </p>
          </Panel>
        </TabPanel>

        <TabPanel value="slots">
          <Panel title="Darshan slot defaults">
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Default capacity per slot"
                type="number"
                min={50}
                value={defaultCapacity}
                onChange={(e) => setDefaultCapacity(Number(e.target.value))}
                hint="Applied to newly created slots"
              />
              <Input
                label="Slot length (minutes)"
                type="number"
                min={15}
                step={15}
                value={slotMinutes}
                onChange={(e) => setSlotMinutes(Number(e.target.value))}
              />
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-md border border-admin-border bg-admin-navy/50 p-3">
                <p className="text-2xs uppercase tracking-wider text-slate">Morning window</p>
                <p className="font-mono text-sm text-ink">
                  {TEMPLE.timings.morning.open} – {TEMPLE.timings.morning.close}
                </p>
              </div>
              <div className="rounded-md border border-admin-border bg-admin-navy/50 p-3">
                <p className="text-2xs uppercase tracking-wider text-slate">Evening window</p>
                <p className="font-mono text-sm text-ink">
                  {TEMPLE.timings.evening.open} – {TEMPLE.timings.evening.close}
                </p>
              </div>
            </div>

            <Button
              variant="primary"
              className="mt-4"
              onClick={() => toast.success('Slot defaults saved')}
            >
              Save defaults
            </Button>
          </Panel>
        </TabPanel>

        <TabPanel value="general">
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Devotee portal">
              <Select
                label="Default language"
                value={defaultLanguage}
                onChange={(e) => setDefaultLanguage(e.target.value)}
                hint="First-time visitors see this language"
              >
                <option value="ta">Tamil (தமிழ்)</option>
                <option value="en">English</option>
                <option value="hi">Hindi (हिन्दी)</option>
              </Select>
            </Panel>

            <Panel title="Simulation">
              <Input
                label="Live refresh interval (seconds)"
                type="number"
                min={1}
                max={30}
                value={tickSeconds}
                onChange={(e) => setTickSeconds(Number(e.target.value))}
                hint="How often the crowd simulation ticks. Production will use live sensor feeds."
              />
              <p className="mt-3 rounded-md border border-admin-border bg-admin-navy/50 p-3 text-2xs text-slate">
                All data in this build is generated from a seeded simulation shared with the devotee
                portal. No sensor, camera or payment system is connected.
              </p>
            </Panel>

            <Panel title="Temple details" className="lg:col-span-2">
              <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Detail label="Name" value={TEMPLE.name} />
                <Detail label="Statue height" value={`${TEMPLE.statueHeightFt} ft`} />
                <Detail label="Phone" value={TEMPLE.phone} />
                <Detail label="Email" value={TEMPLE.email} />
                <Detail
                  label="Address"
                  value={`${TEMPLE.address.line1}, ${TEMPLE.address.line2} — ${TEMPLE.address.pincode}`}
                />
                <Detail
                  label="Coordinates"
                  value={`${TEMPLE.coordinates.lat}, ${TEMPLE.coordinates.lng}`}
                />
                <Detail
                  label="Consecration"
                  value={TEMPLE.statueConsecration.toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                />
                <Detail
                  label="Kumbhabhishekam"
                  value={TEMPLE.kumbhabhishekam.toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                />
              </dl>
            </Panel>
          </div>
        </TabPanel>

        <TabPanel value="users">
          <Panel title="Admin accounts" bodyClassName="p-0">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Email</th>
                  <th scope="col">Role</th>
                  <th scope="col">Department</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {DEMO_ACCOUNTS.map((account) => (
                  <tr key={account.email}>
                    <td className="text-ink">{account.name}</td>
                    <td className="font-mono text-2xs text-slate">{account.email}</td>
                    <td>
                      <Badge tone={account.role === 'super-admin' ? 'crimson' : 'gold'}>
                        {account.role}
                      </Badge>
                    </td>
                    <td>{account.department}</td>
                    <td>
                      <Badge tone={account.email === user?.email ? 'green' : 'neutral'}>
                        {account.email === user?.email ? 'Signed in' : 'Active'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="px-4 py-3 text-2xs text-slate">
              {staff.length} staff and volunteers are managed under Staff &amp; Volunteers. These four
              are the prototype admin logins — any password works.
            </p>
          </Panel>
        </TabPanel>

        <TabPanel value="audit">
          <Panel title="Audit log — today" bodyClassName="p-0">
            <ul className="divide-y divide-admin-border/60">
              {AUDIT_LOG.map((entry) => (
                <li key={`${entry.at}-${entry.action}`} className="flex gap-3 px-4 py-2.5">
                  <span className="w-12 shrink-0 font-mono text-2xs text-temple-gold">
                    {entry.at}
                  </span>
                  <span className="w-40 shrink-0 truncate text-2xs text-ink">{entry.user}</span>
                  <span className="text-2xs text-slate">{entry.action}</span>
                </li>
              ))}
            </ul>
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
      <dd className="break-words text-xs text-ink">{value}</dd>
    </div>
  );
}
