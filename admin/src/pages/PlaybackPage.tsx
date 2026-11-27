import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Bookmark, Download, Pause, Play, SkipBack, SkipForward, Trash2 } from 'lucide-react';
import { getCameras } from '@/lib/services';
import { useLiveCrowd } from '@/hooks';
import { PageTitle } from '@/components/layout';
import { Badge, Button, EmptyState, Panel, Select, StatCard } from '@/components/ui';
import { CameraPlayer } from '@/components/cctv/CameraPlayer';
import { cn } from '@/lib/cn';

interface Mark {
  id: string;
  cameraId: string;
  atMinute: number;
  label: string;
  createdAt: Date;
}

const RETENTION = [
  { id: '24h', label: '24 hours', minutes: 24 * 60 },
  { id: '48h', label: '48 hours', minutes: 48 * 60 },
  { id: '7d', label: '7 days', minutes: 7 * 24 * 60 },
];

export default function PlaybackPage() {
  const { snapshot } = useLiveCrowd();
  const cameras = useMemo(() => getCameras(), []);
  const online = useMemo(() => cameras.filter((c) => c.status === 'online'), [cameras]);

  const [cameraId, setCameraId] = useState(online[0]?.id ?? cameras[0].id);
  const [retention, setRetention] = useState(RETENTION[0]);
  const [position, setPosition] = useState(retention.minutes - 30);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [marks, setMarks] = useState<Mark[]>([]);

  const camera = cameras.find((c) => c.id === cameraId) ?? cameras[0];
  const zone = snapshot.zones.find((z) => z.id === camera.zoneId);

  // Position 0 is the oldest retained footage; `retention.minutes` is now.
  const timestamp = new Date(Date.now() - (retention.minutes - position) * 60000);

  function addMark() {
    const mark: Mark = {
      id: `mark-${Date.now()}`,
      cameraId: camera.id,
      atMinute: position,
      label: `${camera.id} @ ${timestamp.toLocaleTimeString('en-IN', { hour12: false })}`,
      createdAt: new Date(),
    };
    setMarks((prev) => [mark, ...prev]);
    toast.success('Bookmark added');
  }

  return (
    <>
      <PageTitle
        title="Recording Playback"
        subtitle="Scrub recorded footage, bookmark incidents and export clips"
        action={
          <Badge tone="gold">Simulated archive — no real footage is stored</Badge>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Retention" value={retention.label} />
        <StatCard label="Cameras archived" value={online.length} />
        <StatCard label="Bookmarks" value={marks.length} tone="gold" />
        <StatCard
          label="Playing from"
          value={timestamp.toLocaleTimeString('en-IN', { hour12: false })}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Panel
          title={camera.label}
          action={
            <div className="flex items-center gap-2">
              <Select
                value={cameraId}
                onChange={(e) => setCameraId(e.target.value)}
                aria-label="Select camera"
              >
                {cameras.map((c) => (
                  <option key={c.id} value={c.id} disabled={c.status !== 'online'}>
                    {c.id} — {c.label.replace(`${c.id} `, '')}
                    {c.status !== 'online' ? ' (no archive)' : ''}
                  </option>
                ))}
              </Select>
              <Select
                value={retention.id}
                onChange={(e) => {
                  const next = RETENTION.find((r) => r.id === e.target.value) ?? RETENTION[0];
                  setRetention(next);
                  setPosition(next.minutes - 30);
                }}
                aria-label="Retention window"
              >
                {RETENTION.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </Select>
            </div>
          }
          bodyClassName="p-3"
        >
          <CameraPlayer
            camera={camera}
            zone={zone}
            playing={playing}
            nightVision={timestamp.getHours() >= 19 || timestamp.getHours() < 6}
            showOverlay
            speed={speed}
          />

          {/* Transport */}
          <div className="mt-3 space-y-3">
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                aria-label="Back 5 minutes"
                onClick={() => setPosition((p) => Math.max(0, p - 5))}
              >
                <SkipBack className="h-3.5 w-3.5" aria-hidden />
              </Button>
              <Button
                size="sm"
                variant={playing ? 'primary' : 'secondary'}
                aria-label={playing ? 'Pause' : 'Play'}
                onClick={() => setPlaying((v) => !v)}
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </Button>
              <Button
                size="sm"
                variant="outline"
                aria-label="Forward 5 minutes"
                onClick={() => setPosition((p) => Math.min(retention.minutes, p + 5))}
              >
                <SkipForward className="h-3.5 w-3.5" aria-hidden />
              </Button>

              <div className="flex overflow-hidden rounded-md border border-admin-border">
                {[1, 2, 4].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSpeed(s)}
                    aria-pressed={speed === s}
                    className={cn(
                      'px-2 py-1 font-mono text-2xs transition-colors',
                      speed === s
                        ? 'bg-temple-gold font-bold text-admin-navy'
                        : 'text-slate hover:bg-admin-accent hover:text-ink',
                    )}
                  >
                    {s}×
                  </button>
                ))}
              </div>

              <span className="ml-auto font-mono text-2xs text-slate">
                {timestamp.toLocaleString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>

            {/* Scrubber */}
            <div className="relative">
              <input
                type="range"
                min={0}
                max={retention.minutes}
                value={position}
                onChange={(e) => setPosition(Number(e.target.value))}
                aria-label="Timeline position"
                className="w-full accent-temple-gold"
              />
              {/* Bookmark pips */}
              {marks
                .filter((m) => m.cameraId === camera.id)
                .map((m) => (
                  <span
                    key={m.id}
                    className="pointer-events-none absolute top-0 h-2 w-0.5 bg-temple-crimson"
                    style={{ left: `${(m.atMinute / retention.minutes) * 100}%` }}
                    aria-hidden
                  />
                ))}
              <div className="flex justify-between font-mono text-2xs text-slate">
                <span>−{retention.label}</span>
                <span>now</span>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                fullWidth
                leftIcon={<Bookmark className="h-3.5 w-3.5" />}
                onClick={addMark}
              >
                Bookmark this moment
              </Button>
              <Button
                variant="outline"
                fullWidth
                leftIcon={<Download className="h-3.5 w-3.5" />}
                onClick={() => toast.success('Clip export queued (simulated)')}
              >
                Export clip
              </Button>
            </div>
          </div>
        </Panel>

        <Panel title="Bookmarks" bodyClassName="p-0">
          {marks.length === 0 ? (
            <div className="p-4">
              <EmptyState
                title="No bookmarks yet"
                body="Scrub to a moment and bookmark it to build an incident trail."
              />
            </div>
          ) : (
            <ul className="divide-y divide-admin-border/60">
              {marks.map((mark) => (
                <li key={mark.id} className="flex items-center gap-2 px-4 py-2.5">
                  <Bookmark className="h-3.5 w-3.5 shrink-0 text-temple-crimson" aria-hidden />
                  <button
                    type="button"
                    onClick={() => {
                      setCameraId(mark.cameraId);
                      setPosition(mark.atMinute);
                    }}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="truncate font-mono text-2xs text-ink">{mark.label}</p>
                    <p className="text-2xs text-slate">
                      added {mark.createdAt.toLocaleTimeString('en-IN', { hour12: false })}
                    </p>
                  </button>
                  <Button
                    size="xs"
                    variant="ghost"
                    aria-label="Delete bookmark"
                    onClick={() => setMarks((prev) => prev.filter((m) => m.id !== mark.id))}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
