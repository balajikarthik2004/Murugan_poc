import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Camera as CameraIcon, Grid2x2, Grid3x3, LayoutGrid, X } from 'lucide-react';
import type { Camera } from '@shared/index';
import { getCameras } from '@/lib/services';
import { useLiveCrowd } from '@/hooks';
import { PageTitle } from '@/components/layout';
import { Badge, Button, LiveDot, Panel, Select, StatCard } from '@/components/ui';
import { CameraPlayer, FeedControls } from '@/components/cctv/CameraPlayer';
import { cn } from '@/lib/cn';

type GridSize = 4 | 9 | 16;

export default function CctvPage() {
  const { snapshot } = useLiveCrowd();
  const cameras = useMemo(() => getCameras(), []);

  const [gridSize, setGridSize] = useState<GridSize>(9);
  const [playing, setPlaying] = useState(true);
  const [nightVision, setNightVision] = useState(false);
  const [overlay, setOverlay] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [zoneFilter, setZoneFilter] = useState('all');
  const [enlarged, setEnlarged] = useState<Camera | null>(null);

  const zoneById = useMemo(
    () => new Map(snapshot.zones.map((z) => [z.id, z])),
    [snapshot.zones],
  );

  const filtered = useMemo(
    () => (zoneFilter === 'all' ? cameras : cameras.filter((c) => c.zoneId === zoneFilter)),
    [cameras, zoneFilter],
  );

  const visible = filtered.slice(0, gridSize);
  const online = cameras.filter((c) => c.status === 'online').length;
  const recording = cameras.filter((c) => c.isRecording).length;

  const gridClass = {
    4: 'grid-cols-1 sm:grid-cols-2',
    9: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    16: 'grid-cols-2 lg:grid-cols-4',
  }[gridSize];

  return (
    <>
      <PageTitle
        title="CCTV Monitoring"
        subtitle={`${cameras.length} cameras across 7 zones · feeds are simulated in this prototype`}
        action={
          <>
            <LiveDot />
            <Link to="/cctv/playback">
              <Button variant="outline">Playback</Button>
            </Link>
            <Link to="/cctv/health">
              <Button variant="outline">Health</Button>
            </Link>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Cameras online"
          value={`${online}/${cameras.length}`}
          tone={online < cameras.length ? 'saffron' : 'green'}
          icon={<CameraIcon className="h-4 w-4" />}
        />
        <StatCard label="Recording" value={recording} tone="crimson" />
        <StatCard
          label="Avg signal"
          value={Math.round(
            cameras.filter((c) => c.status === 'online').reduce((s, c) => s + c.signalQuality, 0) /
              Math.max(1, online),
          )}
          unit="%"
        />
        <StatCard
          label="AI overlay"
          value={overlay ? 'ON' : 'OFF'}
          tone={overlay ? 'green' : 'neutral'}
        />
      </div>

      <Panel
        className="mt-4"
        title="Camera grid"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <FeedControls
              playing={playing}
              onPlayToggle={() => setPlaying((v) => !v)}
              nightVision={nightVision}
              onNightToggle={() => setNightVision((v) => !v)}
              overlay={overlay}
              onOverlayToggle={() => setOverlay((v) => !v)}
              speed={speed}
              onSpeed={setSpeed}
              onSnapshot={() => toast.success('Snapshot captured (simulated)')}
            />

            <div className="flex overflow-hidden rounded-md border border-admin-border">
              {([4, 9, 16] as GridSize[]).map((size) => {
                const Icon = size === 4 ? Grid2x2 : size === 9 ? Grid3x3 : LayoutGrid;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setGridSize(size)}
                    aria-pressed={gridSize === size}
                    aria-label={`${Math.sqrt(size)}x${Math.sqrt(size)} grid`}
                    className={cn(
                      'px-2 py-1.5 transition-colors',
                      gridSize === size
                        ? 'bg-temple-gold text-admin-navy'
                        : 'text-slate hover:bg-admin-accent hover:text-ink',
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden />
                  </button>
                );
              })}
            </div>
          </div>
        }
        bodyClassName="p-3"
      >
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <Select
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
            aria-label="Filter by zone"
            className="max-w-[14rem]"
          >
            <option value="all">All zones ({cameras.length})</option>
            {snapshot.zones.map((zone) => (
              <option key={zone.id} value={zone.id}>
                {zone.name} ({cameras.filter((c) => c.zoneId === zone.id).length})
              </option>
            ))}
          </Select>
          <span className="text-2xs text-slate">
            Showing {visible.length} of {filtered.length}
          </span>
        </div>

        <div className={cn('grid gap-2', gridClass)}>
          {visible.map((camera) => (
            <CameraPlayer
              key={camera.id}
              camera={camera}
              zone={zoneById.get(camera.zoneId)}
              playing={playing}
              nightVision={nightVision}
              showOverlay={overlay}
              speed={speed}
              compact={gridSize === 16}
              onEnlarge={() => setEnlarged(camera)}
            />
          ))}
        </div>
      </Panel>

      {/* Camera status strip */}
      <Panel className="mt-4" title="Camera status" bodyClassName="p-3">
        <ul className="flex flex-wrap gap-2">
          {cameras.map((camera) => (
            <li key={camera.id}>
              <button
                type="button"
                onClick={() => setEnlarged(camera)}
                className={cn(
                  'flex items-center gap-1.5 rounded-md border px-2 py-1.5 transition-colors',
                  camera.status === 'online'
                    ? 'border-admin-border hover:border-temple-gold/50'
                    : 'border-temple-crimson/40 bg-temple-crimson/5',
                )}
              >
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full',
                    camera.status === 'online'
                      ? 'bg-temple-green'
                      : camera.status === 'maintenance'
                        ? 'bg-temple-saffron'
                        : 'bg-temple-crimson',
                  )}
                  aria-hidden
                />
                <span className="font-mono text-2xs text-ink">{camera.id}</span>
                <span className="font-mono text-2xs text-slate">{camera.signalQuality}%</span>
              </button>
            </li>
          ))}
        </ul>
      </Panel>

      {/* Enlarged view */}
      {enlarged && (
        <div className="fixed inset-0 z-50 flex flex-col bg-temple-deep-900/95 p-4 backdrop-blur-sm">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="font-mono text-sm font-bold text-white">{enlarged.label}</p>
              <p className="text-2xs text-slate-rail">
                {snapshot.zones.find((z) => z.id === enlarged.zoneId)?.name} ·{' '}
                {enlarged.type.toUpperCase()} · signal {enlarged.signalQuality}%
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone={enlarged.status === 'online' ? 'green' : 'crimson'}>
                {enlarged.status}
              </Badge>
              <button
                type="button"
                onClick={() => setEnlarged(null)}
                aria-label="Close enlarged view"
                className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
          </div>

          <div className="mx-auto w-full max-w-5xl flex-1">
            <CameraPlayer
              camera={enlarged}
              zone={zoneById.get(enlarged.zoneId)}
              playing={playing}
              nightVision={nightVision}
              showOverlay={overlay}
              speed={speed}
            />
          </div>

          <div className="mt-3 flex justify-center">
            <FeedControls
              playing={playing}
              onPlayToggle={() => setPlaying((v) => !v)}
              nightVision={nightVision}
              onNightToggle={() => setNightVision((v) => !v)}
              overlay={overlay}
              onOverlayToggle={() => setOverlay((v) => !v)}
              speed={speed}
              onSpeed={setSpeed}
              onSnapshot={() => toast.success(`Snapshot captured from ${enlarged.id} (simulated)`)}
            />
          </div>
        </div>
      )}
    </>
  );
}
