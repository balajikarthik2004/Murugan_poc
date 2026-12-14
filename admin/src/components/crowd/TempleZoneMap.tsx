import { motion } from 'framer-motion';
import { DENSITY_COLORS, ZONE_FLOW, occupancyPct, type Zone } from '@shared/index';
import { cn } from '@/lib/cn';

/**
 * The command-centre temple layout.
 *
 * Same geometry as the devotee portal's map (both read ZONE_SEED.shape), drawn
 * for a dark control-room screen and with flow animation that highlights the
 * two known bottlenecks: the hill steps and the queue corridor.
 */
/** Rough half-width of a zone label at 18px, for placing the density dot. */
function labelHalf(name: string) {
  return (name.length * 8.6) / 2;
}

export function TempleZoneMap({
  zones,
  selectedId,
  onSelect,
  showFlow = true,
  className,
}: {
  zones: Zone[];
  selectedId?: string | null;
  onSelect?: (zone: Zone) => void;
  showFlow?: boolean;
  className?: string;
}) {
  const byId = new Map(zones.map((z) => [z.id, z]));

  return (
    <div className={cn('relative overflow-hidden rounded-xl bg-admin-media', className)}>
      <svg viewBox="0 0 1000 700" className="h-full w-full" role="img" aria-label="Temple zone map">
        <defs>
          <pattern id="adminGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0 L0 0 0 40" fill="none" stroke="rgba(100,116,139,0.1)" strokeWidth="1" />
          </pattern>
          <pattern id="adminSteps" width="12" height="12" patternUnits="userSpaceOnUse">
            <path d="M0 12 H12" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
          </pattern>
        </defs>

        <image
          href="/about-temple-aerial.jpg"
          width="1000"
          height="700"
          preserveAspectRatio="xMidYMid slice"
          opacity=".78"
        />
        <rect width="1000" height="700" fill="url(#adminGrid)" />
        <text
          x="26"
          y="40"
          fill="white"
          fontWeight="bold"
          fontSize="17"
          stroke="#072820"
          strokeWidth="5"
          paintOrder="stroke"
        >
          MURUGAN TEMPLE · SIMULATED ZONES
        </text>

        {/* Hill contours */}
        {[620, 530, 440, 350, 260, 180].map((y, i) => (
          <path
            key={y}
            d={`M40 ${y} Q 500 ${y - 55 - i * 6} 960 ${y}`}
            fill="none"
            stroke="rgba(212,168,67,0.07)"
            strokeWidth="1.5"
          />
        ))}

        {showFlow &&
          ZONE_FLOW.map((edge) => {
            const from = byId.get(edge.from);
            const to = byId.get(edge.to);
            if (!from || !to) return null;
            return (
              <FlowEdge
                key={`${edge.from}-${edge.to}`}
                from={from}
                to={to}
                bottleneck={edge.bottleneck}
              />
            );
          })}

        {zones.map((zone) => {
          const pct = occupancyPct(zone);
          const color = DENSITY_COLORS[zone.densityLevel];
          const selected = selectedId === zone.id;

          return (
            <g
              key={zone.id}
              role={onSelect ? 'button' : undefined}
              tabIndex={onSelect ? 0 : undefined}
              aria-label={`${zone.name}, ${zone.currentCount} of ${zone.maxCapacity}, ${zone.densityLevel}`}
              onClick={() => onSelect?.(zone)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect?.(zone);
                }
              }}
              className={cn(onSelect && 'cursor-pointer focus:outline-none')}
            >
              {/* Base plate keeps every zone readable even when near-empty;
                  the density colour then washes over it. */}
              <polygon points={zone.shape} fill="#0B3026" fillOpacity={0.92} />
              <motion.polygon
                points={zone.shape}
                fill={color}
                initial={false}
                animate={{ fillOpacity: selected ? 0.45 : 0.1 + pct * 0.42 }}
                transition={{ duration: 0.5 }}
                stroke={color}
                strokeWidth={selected ? 4 : 2}
                strokeOpacity={selected ? 1 : 0.75}
              />

              {zone.id === 'hilltop-steps' && (
                <polygon points={zone.shape} fill="url(#adminSteps)" />
              )}

              {zone.densityLevel === 'critical' && (
                <motion.polygon
                  points={zone.shape}
                  fill="none"
                  stroke={color}
                  strokeWidth={3}
                  animate={{ opacity: [0.9, 0.08, 0.9] }}
                  transition={{ repeat: Infinity, duration: 1.6 }}
                />
              )}

              {/* Density is carried by a dot beside the name, so the count
                  itself can stay white and legible at any fill level. */}
              <circle
                cx={zone.coordinates.x - labelHalf(zone.name) - 11}
                cy={zone.coordinates.y - 23}
                r="5"
                fill={color}
              />
              <text
                x={zone.coordinates.x + 6}
                y={zone.coordinates.y - 18}
                textAnchor="middle"
                stroke="#08291f"
                strokeWidth="5"
                paintOrder="stroke"
                className="fill-white text-[18px] font-semibold"
              >
                {zone.name}
              </text>
              <text
                x={zone.coordinates.x}
                y={zone.coordinates.y + 16}
                textAnchor="middle"
                className="fill-white text-[27px] font-bold"
                style={{ fontFamily: 'JetBrains Mono, monospace' }}
              >
                {zone.currentCount}
              </text>
              <text
                x={zone.coordinates.x}
                y={zone.coordinates.y + 40}
                textAnchor="middle"
                className="text-[15px]"
                stroke="#08291f"
                strokeWidth="4"
                paintOrder="stroke"
                style={{ fill: '#efffec', fontFamily: 'JetBrains Mono, monospace' }}
              >
                {Math.round(pct * 100)}% of {zone.maxCapacity}
              </text>

              {zone.isGateControlled && !zone.gateOpen && (
                <g>
                  <rect
                    x={zone.coordinates.x - 48}
                    y={zone.coordinates.y + 54}
                    width="96"
                    height="24"
                    rx="12"
                    fill="#E22E26"
                  />
                  <text
                    x={zone.coordinates.x}
                    y={zone.coordinates.y + 71}
                    textAnchor="middle"
                    className="fill-white text-[13px] font-bold"
                  >
                    GATE HELD
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Statue marker */}
        <g>
          <circle cx="500" cy="26" r="15" fill="#D99628" />
          <text x="500" y="33" textAnchor="middle" className="fill-[#06201A] text-[17px] font-bold">
            ௐ
          </text>
        </g>
      </svg>
    </div>
  );
}

function FlowEdge({ from, to, bottleneck }: { from: Zone; to: Zone; bottleneck: boolean }) {
  const path = `M${from.coordinates.x} ${from.coordinates.y} L${to.coordinates.x} ${to.coordinates.y}`;
  const hot = bottleneck && (from.densityLevel === 'high' || from.densityLevel === 'critical');
  const stroke = hot ? '#E22E26' : bottleneck ? '#D99628' : 'rgba(100,116,139,0.45)';
  // Flow runs faster when the upstream zone is quiet, slower when it is jammed.
  const duration = hot ? 4.5 : bottleneck ? 3.2 : 2.4;

  return (
    <g>
      <path
        d={path}
        stroke={stroke}
        strokeWidth={bottleneck ? 2.5 : 1.5}
        strokeDasharray="9 7"
        fill="none"
      />
      {[0, 0.33, 0.66].map((offset) => (
        <motion.circle
          key={offset}
          r={bottleneck ? 5 : 3.5}
          fill={stroke}
          initial={{ offsetDistance: `${offset * 100}%` }}
          animate={{ offsetDistance: `${offset * 100 + 100}%` }}
          transition={{ repeat: Infinity, duration, ease: 'linear' }}
          style={{ offsetPath: `path("${path}")` }}
        />
      ))}
      {bottleneck && (
        <text
          x={(from.coordinates.x + to.coordinates.x) / 2 + 70}
          y={(from.coordinates.y + to.coordinates.y) / 2}
          className="text-[14px] font-semibold"
          style={{ fill: stroke }}
        >
          BOTTLENECK
        </text>
      )}
    </g>
  );
}
