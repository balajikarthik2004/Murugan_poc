import { useState } from 'react';
import { motion } from 'framer-motion';
import { Maximize2, Moon, Pause, Play, Sun, Wifi, WifiOff } from 'lucide-react';
import { type Camera } from '@shared/index';
import { useClock } from '@/hooks';
import { Badge } from '@/components/ui';
import { cn } from '@/lib/cn';

/** Preview frames are temple photos. Camera health and recording status are simulated. */
export function CameraPlayer({
  camera,
  playing,
  nightVision,
  speed = 1,
  timestamp,
  onEnlarge,
}: {
  camera: Camera;
  playing: boolean;
  nightVision: boolean;
  speed?: number;
  timestamp?: Date;
  onEnlarge?: () => void;
}) {
  const clock = useClock();
  const [pausedAt, setPausedAt] = useState<Date | null>(null);
  if (!playing && !pausedAt) setPausedAt(clock);
  if (playing && pausedAt) setPausedAt(null);
  const now = timestamp ?? pausedAt ?? clock;

  const offline = camera.status !== 'online';

  return (
    <div
      className={cn(
        'group relative overflow-hidden bg-black',
        offline && 'border-temple-crimson/40',
      )}
    >
      <div className="relative aspect-video w-full">
        {offline ? (
          <OfflinePlate camera={camera} />
        ) : (
          <div className={cn('absolute inset-0', nightVision && 'feed-night')}>
            <img
              src={camera.posterUrl}
              className="h-full w-full object-cover"
              alt=""
              style={{
                objectPosition:
                  camera.zoneId === 'entry-gate'
                    ? 'center 85%'
                    : camera.zoneId === 'sanctum'
                      ? 'center 64%'
                      : 'center',
              }}
            />
            <div className="feed-noise absolute inset-0" aria-hidden />
            {playing && (
              <motion.div
                className="absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-transparent via-white/5 to-transparent"
                animate={{ y: ['-100%', '400%'] }}
                transition={{ repeat: Infinity, duration: 6 / speed, ease: 'linear' }}
                aria-hidden
              />
            )}
          </div>
        )}

        {/* Top bar */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 bg-gradient-to-b from-black/70 to-transparent p-2">
          <div className="min-w-0">
            <p className="rounded bg-black/55 px-2 py-1 font-mono text-xs font-bold tracking-wider text-white">
              {camera.id}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {camera.isRecording && !timestamp && !offline && (
              <span className="flex items-center gap-1 rounded bg-black/60 px-1.5 py-0.5">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-temple-crimson" />
                <span className="font-mono text-[0.6rem] font-bold text-white">REC</span>
              </span>
            )}
            {speed !== 1 && (
              <span className="rounded bg-black/60 px-1.5 py-0.5 font-mono text-[0.6rem] text-temple-gold">
                {speed}×
              </span>
            )}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/75 to-transparent p-2">
          <span className="font-mono text-[0.6rem] text-white/85">
            {now.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })}{' '}
            {now.toLocaleTimeString('en-IN', { hour12: false })}
          </span>
          <div className="flex items-center gap-1.5">
            {offline ? (
              <WifiOff className="h-3 w-3 text-temple-crimson" aria-hidden />
            ) : (
              <Wifi
                className={cn(
                  'h-3 w-3',
                  camera.signalQuality > 85
                    ? 'text-emerald-300'
                    : camera.signalQuality > 70
                      ? 'text-temple-saffron'
                      : 'text-temple-crimson',
                )}
                aria-hidden
              />
            )}
          </div>
        </div>

        {/* Hover controls */}
        {onEnlarge && (
          <button
            type="button"
            onClick={onEnlarge}
            aria-label={`Enlarge ${camera.id}`}
            className="absolute inset-0 grid place-items-center bg-black/0 opacity-0 transition-all group-hover:bg-black/30 group-hover:opacity-100 focus-visible:bg-black/30 focus-visible:opacity-100"
          >
            <span className="rounded-full bg-black/70 p-2.5 text-white">
              <Maximize2 className="h-4 w-4" aria-hidden />
            </span>
          </button>
        )}

        {!playing && !offline && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center bg-black/45">
            <Pause className="h-7 w-7 text-white/80" aria-hidden />
          </div>
        )}
      </div>
    </div>
  );
}

function OfflinePlate({ camera }: { camera: Camera }) {
  return (
    <div className="absolute inset-0 grid place-items-center bg-[#0b0f18]">
      <div className="flex flex-col items-center gap-2 text-center">
        <WifiOff className="h-7 w-7 text-temple-crimson" aria-hidden />
        <p className="font-mono text-2xs font-bold uppercase tracking-wider text-temple-crimson">
          {camera.status === 'maintenance' ? 'Under maintenance' : 'Signal lost'}
        </p>
        <p className="font-mono text-[0.6rem] text-slate">
          Last seen {camera.lastPing.toLocaleTimeString('en-IN', { hour12: false })}
        </p>
      </div>
      <div className="feed-noise pointer-events-none absolute inset-0 opacity-50" aria-hidden />
    </div>
  );
}

/* ------------------------------------------------------------- Controls */

export function FeedControls({
  playing,
  onPlayToggle,
  nightVision,
  onNightToggle,
  speed,
  onSpeed,
  onSnapshot,
}: {
  playing: boolean;
  onPlayToggle: () => void;
  nightVision: boolean;
  onNightToggle: () => void;
  speed: number;
  onSpeed: (s: number) => void;
  onSnapshot: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <ControlButton
        onClick={onPlayToggle}
        label={playing ? 'Pause all' : 'Play all'}
        active={playing}
      >
        {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
      </ControlButton>

      <ControlButton onClick={onNightToggle} label="Night vision" active={nightVision}>
        {nightVision ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
      </ControlButton>

      <div className="flex overflow-hidden rounded-md border border-admin-border">
        {[1, 2, 4].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onSpeed(s)}
            aria-pressed={speed === s}
            className={cn(
              'px-2 py-1 font-mono text-2xs transition-colors',
              speed === s
                ? 'bg-temple-gold text-admin-navy font-bold'
                : 'text-slate hover:bg-admin-accent hover:text-white',
            )}
          >
            {s}×
          </button>
        ))}
      </div>

      <ControlButton onClick={onSnapshot} label="Capture snapshot">
        <Maximize2 className="h-3.5 w-3.5" />
      </ControlButton>
    </div>
  );
}

function ControlButton({
  children,
  onClick,
  label,
  active,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        'rounded-md border border-admin-border p-1.5 transition-colors',
        active
          ? 'border-temple-gold/60 bg-temple-gold/15 text-temple-gold'
          : 'text-slate hover:bg-admin-accent hover:text-white',
      )}
    >
      {children}
    </button>
  );
}

export function CameraStatusPill({ camera }: { camera: Camera }) {
  const tone =
    camera.status === 'online' ? 'green' : camera.status === 'maintenance' ? 'saffron' : 'crimson';
  return <Badge tone={tone}>{camera.status}</Badge>;
}
