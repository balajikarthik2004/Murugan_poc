import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Maximize2, Moon, Pause, Play, Radio, Sun, Wifi, WifiOff } from 'lucide-react';
import { DENSITY_COLORS, type AIDetection, type Camera, type Zone } from '@shared/index';
import { getDetections } from '@/lib/services';
import { useClock, useTick } from '@/hooks';
import { Badge } from '@/components/ui';
import { cn } from '@/lib/cn';

/**
 * A simulated camera feed.
 *
 * There is no real video in the prototype. Each tile renders a generated scene
 * — a gradient plate, a scanline overlay and drifting silhouettes whose count
 * tracks the zone's live density — so the grid genuinely reacts to the crowd
 * simulation rather than looping a static clip.
 *
 * To use real footage, drop files into `public/feeds/` and swap `<SceneCanvas>`
 * for `<video src={camera.feedUrl} poster={camera.posterUrl} …>`.
 */
export function CameraPlayer({
  camera,
  zone,
  playing,
  nightVision,
  showOverlay,
  speed = 1,
  compact = false,
  onEnlarge,
}: {
  camera: Camera;
  zone?: Zone;
  playing: boolean;
  nightVision: boolean;
  showOverlay: boolean;
  speed?: number;
  compact?: boolean;
  onEnlarge?: () => void;
}) {
  const now = useClock();
  const tick = useTick(3000);

  const density = zone ? zone.currentCount / zone.maxCapacity : 0.3;
  const offline = camera.status !== 'online';

  const detections = useMemo(
    () => (showOverlay && !offline ? getDetections(camera.id, density) : []),
    // `tick` drifts the boxes so the overlay looks live.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [camera.id, density, showOverlay, offline, tick],
  );

  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-md border border-admin-border bg-black',
        offline && 'border-temple-crimson/40',
      )}
    >
      <div className="relative aspect-video w-full">
        {offline ? (
          <OfflinePlate camera={camera} />
        ) : (
          <SceneCanvas
            camera={camera}
            density={density}
            playing={playing}
            nightVision={nightVision}
            speed={speed}
          />
        )}

        {showOverlay && !offline && <DetectionOverlay detections={detections} />}

        {/* Top bar */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 bg-gradient-to-b from-black/70 to-transparent p-2">
          <div className="min-w-0">
            <p className="truncate font-mono text-2xs font-bold text-white">{camera.id}</p>
            {!compact && (
              <p className="truncate text-2xs text-white/60">
                {camera.label.replace(`${camera.id} `, '')}
              </p>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {camera.isRecording && !offline && (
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
            {zone && (
              <span
                className="rounded px-1.5 py-0.5 font-mono text-[0.6rem] font-bold"
                style={{
                  backgroundColor: `${DENSITY_COLORS[zone.densityLevel]}33`,
                  color: DENSITY_COLORS[zone.densityLevel],
                }}
              >
                {zone.currentCount}
              </span>
            )}
            {offline ? (
              <WifiOff className="h-3 w-3 text-temple-crimson" aria-hidden />
            ) : (
              <Wifi
                className={cn(
                  'h-3 w-3',
                  camera.signalQuality > 85
                    ? 'text-temple-green'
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

/* ----------------------------------------------------------------- Scene */

/**
 * Generated camera scene. Silhouette count follows the zone's live density, so
 * a busy sanctum looks busy on the wall of screens.
 */
function SceneCanvas({
  camera,
  density,
  playing,
  nightVision,
  speed,
}: {
  camera: Camera;
  density: number;
  playing: boolean;
  nightVision: boolean;
  speed: number;
}) {
  const figures = useMemo(() => {
    const count = Math.round(4 + density * 26);
    const seed = camera.id.charCodeAt(4) + camera.id.charCodeAt(5);
    return Array.from({ length: count }, (_, i) => {
      const n = (seed + i * 37) % 100;
      const m = (seed + i * 53) % 100;
      return {
        id: i,
        left: 4 + (n / 100) * 90,
        bottom: 6 + (m / 100) * 52,
        scale: 0.5 + ((n % 40) / 40) * 0.7,
        drift: ((i % 5) - 2) * 7,
        duration: 7 + (i % 6) * 2.5,
        delay: (i % 9) * 0.7,
      };
    });
  }, [camera.id, density]);

  const palette = SCENE_PALETTE[camera.zoneId] ?? SCENE_PALETTE.default;

  return (
    <div
      className={cn('absolute inset-0 overflow-hidden', nightVision && 'feed-night')}
      style={{ background: palette.bg }}
    >
      {/* Ground plane */}
      <div className="absolute inset-x-0 bottom-0 h-[62%]" style={{ background: palette.ground }} />

      {/* Architectural suggestion */}
      <div className="absolute inset-0 opacity-30" aria-hidden>
        {palette.structure}
      </div>

      {/* Moving devotees */}
      {figures.map((fig) => (
        <motion.span
          key={fig.id}
          className="absolute rounded-t-full bg-black/55"
          style={{
            left: `${fig.left}%`,
            bottom: `${fig.bottom}%`,
            width: `${1.6 * fig.scale}rem`,
            height: `${2.8 * fig.scale}rem`,
          }}
          animate={
            playing
              ? { x: [0, fig.drift, 0], y: [0, -3, 0], opacity: [0.75, 0.95, 0.75] }
              : undefined
          }
          transition={{
            repeat: Infinity,
            duration: fig.duration / speed,
            delay: fig.delay,
            ease: 'easeInOut',
          }}
        >
          <span
            className="absolute left-1/2 top-[-38%] h-[38%] w-[62%] -translate-x-1/2 rounded-full bg-black/55"
            aria-hidden
          />
        </motion.span>
      ))}

      {/* Scanlines + vignette */}
      <div className="feed-noise pointer-events-none absolute inset-0" aria-hidden />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ boxShadow: 'inset 0 0 80px rgba(0,0,0,0.75)' }}
        aria-hidden
      />
      {playing && (
        <motion.div
          className="pointer-events-none absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-white/5 to-transparent"
          animate={{ y: ['-20%', '120%'] }}
          transition={{ repeat: Infinity, duration: 6 / speed, ease: 'linear' }}
          aria-hidden
        />
      )}
    </div>
  );
}

const SCENE_PALETTE: Record<
  string,
  { bg: string; ground: string; structure: React.ReactNode }
> = {
  'entry-gate': {
    bg: 'linear-gradient(180deg,#1b2e28 0%,#26403a 60%,#2f4d45 100%)',
    ground: 'linear-gradient(180deg,#243a34,#13241f)',
    structure: (
      <svg viewBox="0 0 160 90" className="h-full w-full" preserveAspectRatio="none">
        <rect x="10" y="12" width="18" height="52" fill="#09150F" />
        <rect x="132" y="12" width="18" height="52" fill="#09150F" />
        <rect x="10" y="8" width="140" height="10" fill="#09150F" />
      </svg>
    ),
  },
  'hilltop-steps': {
    bg: 'linear-gradient(180deg,#172823 0%,#28443C 100%)',
    ground: 'linear-gradient(180deg,#2D4A42,#17272C)',
    structure: (
      <svg viewBox="0 0 160 90" className="h-full w-full" preserveAspectRatio="none">
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x="25" y={26 + i * 6} width="110" height="3" fill="#08130E" />
        ))}
      </svg>
    ),
  },
  'queue-corridor': {
    bg: 'linear-gradient(180deg,#1C302A 0%,#27423B 100%)',
    ground: 'linear-gradient(180deg,#2E4B43,#16251F)',
    structure: (
      <svg viewBox="0 0 160 90" className="h-full w-full" preserveAspectRatio="none">
        <rect x="18" y="18" width="5" height="52" fill="#09150F" />
        <rect x="137" y="18" width="5" height="52" fill="#09150F" />
        <rect x="50" y="22" width="3" height="48" fill="#09150F" />
        <rect x="107" y="22" width="3" height="48" fill="#09150F" />
      </svg>
    ),
  },
  sanctum: {
    bg: 'linear-gradient(180deg,#3A2C16 0%,#55431F 100%)',
    ground: 'linear-gradient(180deg,#5C4A26,#332814)',
    structure: (
      <svg viewBox="0 0 160 90" className="h-full w-full" preserveAspectRatio="none">
        <path d="M60 70 L60 30 L80 14 L100 30 L100 70 Z" fill="#1D1507" />
        <rect x="72" y="42" width="16" height="28" fill="#D99628" opacity="0.45" />
      </svg>
    ),
  },
  pradakshina: {
    bg: 'linear-gradient(180deg,#1E3029 0%,#2B443C 100%)',
    ground: 'linear-gradient(180deg,#334F46,#18282C)',
    structure: (
      <svg viewBox="0 0 160 90" className="h-full w-full" preserveAspectRatio="none">
        {[20, 55, 105, 140].map((x) => (
          <rect key={x} x={x} y="16" width="9" height="54" fill="#0D1A15" />
        ))}
      </svg>
    ),
  },
  parking: {
    bg: 'linear-gradient(180deg,#1A2A25 0%,#243A33 100%)',
    ground: 'linear-gradient(180deg,#2A4339,#13211C)',
    structure: (
      <svg viewBox="0 0 160 90" className="h-full w-full" preserveAspectRatio="none">
        {Array.from({ length: 7 }, (_, i) => (
          <rect key={i} x={12 + i * 21} y="40" width="2" height="34" fill="#D8E6DE" opacity="0.5" />
        ))}
      </svg>
    ),
  },
  'annadanam-hall': {
    bg: 'linear-gradient(180deg,#1B2F26 0%,#2A443A 100%)',
    ground: 'linear-gradient(180deg,#314E43,#15271F)',
    structure: (
      <svg viewBox="0 0 160 90" className="h-full w-full" preserveAspectRatio="none">
        <rect x="18" y="44" width="124" height="5" fill="#0B170F" />
        <rect x="18" y="60" width="124" height="5" fill="#0B170F" />
      </svg>
    ),
  },
  default: {
    bg: 'linear-gradient(180deg,#1B2C26 0%,#26403A 100%)',
    ground: 'linear-gradient(180deg,#2D4940,#15241E)',
    structure: null,
  },
};

/* ------------------------------------------------------------- Overlays */

function DetectionOverlay({ detections }: { detections: AIDetection[] }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {detections.map((det) => {
        const color = DETECTION_COLOR[det.kind];
        return (
          <motion.div
            key={det.id}
            className="absolute border-2"
            style={{
              left: `${det.box.x}%`,
              top: `${det.box.y}%`,
              width: `${det.box.w}%`,
              height: `${det.box.h}%`,
              borderColor: color,
              backgroundColor: `${color}1A`,
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
          >
            <span
              className="absolute -top-[1.1rem] left-0 whitespace-nowrap px-1 font-mono text-[0.6rem] font-bold text-black"
              style={{ backgroundColor: color }}
            >
              {det.label} {det.confidence}%
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}

const DETECTION_COLOR: Record<AIDetection['kind'], string> = {
  'crowd-density': '#D99628',
  'unattended-object': '#D99628',
  'perimeter-breach': '#E22E26',
  'unusual-gathering': '#3E8E8E',
};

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
  overlay,
  onOverlayToggle,
  speed,
  onSpeed,
  onSnapshot,
}: {
  playing: boolean;
  onPlayToggle: () => void;
  nightVision: boolean;
  onNightToggle: () => void;
  overlay: boolean;
  onOverlayToggle: () => void;
  speed: number;
  onSpeed: (s: number) => void;
  onSnapshot: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <ControlButton onClick={onPlayToggle} label={playing ? 'Pause all' : 'Play all'} active={playing}>
        {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
      </ControlButton>

      <ControlButton onClick={onNightToggle} label="Night vision" active={nightVision}>
        {nightVision ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
      </ControlButton>

      <ControlButton onClick={onOverlayToggle} label="AI overlay" active={overlay}>
        <Radio className="h-3.5 w-3.5" />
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
