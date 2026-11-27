import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { DENSITY_COLORS, ZONE_FLOW, occupancyPct, type Zone } from '@shared/index';
import { useLocalisedField, useReducedMotion } from '@/hooks';
import { cn } from '@/lib/cn';

/**
 * Interactive temple layout.
 *
 * The hill runs bottom (entry, parking) to top (sanctum) on a 1000x700 grid.
 * Zone polygons come from ZONE_SEED.shape so the admin portal can render the
 * exact same map from the exact same data.
 */
export function TempleLayoutMap({
  zones,
  selectedId,
  onSelect,
  className,
}: {
  zones: Zone[];
  selectedId?: string | null;
  onSelect?: (zone: Zone) => void;
  className?: string;
}) {
  const { t } = useTranslation();
  const localised = useLocalisedField();
  const reduced = useReducedMotion();
  const byId = new Map(zones.map((z) => [z.id, z]));

  return (
    <div className={cn('relative overflow-hidden rounded-2xl bg-temple-deep-950', className)}>
      <svg
        viewBox="0 0 1000 700"
        className="h-full w-full"
        role="img"
        aria-label={t('crowd.mapTitle')}
      >
        <defs>
          <linearGradient id="hillside" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0B3026" />
            <stop offset="100%" stopColor="#051A14" />
          </linearGradient>
          <pattern id="steps" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M0 10 H10" stroke="rgba(250,246,240,0.12)" strokeWidth="1.5" />
          </pattern>
        </defs>

        <rect width="1000" height="700" fill="url(#hillside)" />

        {/* Hill contour lines, suggesting the climb */}
        {[620, 530, 440, 350, 260, 180].map((y, i) => (
          <path
            key={y}
            d={`M40 ${y} Q 500 ${y - 55 - i * 6} 960 ${y}`}
            fill="none"
            stroke="rgba(196,132,55,0.12)"
            strokeWidth="1.5"
          />
        ))}

        {/* Flow lines between zones */}
        {ZONE_FLOW.map((edge) => {
          const from = byId.get(edge.from);
          const to = byId.get(edge.to);
          if (!from || !to) return null;
          return (
            <FlowLine
              key={`${edge.from}-${edge.to}`}
              from={from}
              to={to}
              bottleneck={edge.bottleneck}
              animate={!reduced}
            />
          );
        })}

        {/* Zones */}
        {zones.map((zone) => {
          const pct = occupancyPct(zone);
          const color = DENSITY_COLORS[zone.densityLevel];
          const selected = selectedId === zone.id;
          const interactive = Boolean(onSelect);

          return (
            <g
              key={zone.id}
              role={interactive ? 'button' : undefined}
              tabIndex={interactive ? 0 : undefined}
              aria-label={`${localised(zone, 'name')}, ${t(`density.${zone.densityLevel}`)}, ${Math.round(pct * 100)}% ${t('crowd.occupied')}`}
              onClick={() => onSelect?.(zone)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onSelect?.(zone);
                }
              }}
              className={cn(interactive && 'cursor-pointer focus:outline-none')}
            >
              {/* Base plate keeps every zone readable even when near-empty. */}
              <polygon points={zone.shape} fill="#0B3026" fillOpacity={0.9} />
              <motion.polygon
                points={zone.shape}
                fill={color}
                initial={false}
                animate={{ fillOpacity: selected ? 0.5 : 0.12 + pct * 0.42 }}
                transition={{ duration: 0.6 }}
                stroke={color}
                strokeWidth={selected ? 4 : 2}
                strokeOpacity={selected ? 1 : 0.8}
              />
              {zone.id === 'hilltop-steps' && (
                <polygon points={zone.shape} fill="url(#steps)" />
              )}

              {/* Pulse on a critical zone */}
              {zone.densityLevel === 'critical' && !reduced && (
                <motion.polygon
                  points={zone.shape}
                  fill="none"
                  stroke={color}
                  strokeWidth={3}
                  animate={{ opacity: [0.9, 0.1, 0.9] }}
                  transition={{ repeat: Infinity, duration: 1.8 }}
                />
              )}

              {/* Density reads from the dot, so the count stays ivory-white
                  and legible whatever the fill behind it. */}
              <circle cx={zone.coordinates.x - 7} cy={zone.coordinates.y - 44} r="5" fill={color} />
              <text
                x={zone.coordinates.x}
                y={zone.coordinates.y - 16}
                textAnchor="middle"
                className="fill-ivory text-[19px] font-semibold"
              >
                {localised(zone, 'name')}
              </text>
              <text
                x={zone.coordinates.x}
                y={zone.coordinates.y + 16}
                textAnchor="middle"
                className="fill-ivory font-mono text-[26px] font-bold"
              >
                {zone.currentCount}
              </text>
              <text
                x={zone.coordinates.x}
                y={zone.coordinates.y + 38}
                textAnchor="middle"
                className="font-mono text-[14px]"
                fill={color}
              >
                {Math.round(pct * 100)}%
              </text>

              {zone.isGateControlled && !zone.gateOpen && (
                <g>
                  <rect
                    x={zone.coordinates.x - 52}
                    y={zone.coordinates.y + 50}
                    width="104"
                    height="26"
                    rx="13"
                    fill="#E22E26"
                  />
                  <text
                    x={zone.coordinates.x}
                    y={zone.coordinates.y + 68}
                    textAnchor="middle"
                    className="fill-white font-sans text-[14px] font-bold"
                  >
                    {t('crowd.gateClosed')}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Statue marker at the summit */}
        <g>
          <circle cx="500" cy="26" r="16" fill="#D99628" />
          <text x="500" y="33" textAnchor="middle" className="fill-[#06201A] text-[18px] font-bold">
            ௐ
          </text>
        </g>
      </svg>
    </div>
  );
}

function FlowLine({
  from,
  to,
  bottleneck,
  animate,
}: {
  from: Zone;
  to: Zone;
  bottleneck: boolean;
  animate: boolean;
}) {
  const path = `M${from.coordinates.x} ${from.coordinates.y} L${to.coordinates.x} ${to.coordinates.y}`;
  const stroke = bottleneck ? '#D99628' : 'rgba(196,132,55,0.45)';

  return (
    <g>
      <path d={path} stroke={stroke} strokeWidth={bottleneck ? 3 : 2} strokeDasharray="10 8" fill="none" />
      {animate && (
        <motion.circle
          r={bottleneck ? 6 : 4}
          fill={bottleneck ? '#D99628' : '#D99628'}
          initial={{ offsetDistance: '0%' }}
          animate={{ offsetDistance: '100%' }}
          transition={{ repeat: Infinity, duration: bottleneck ? 3.4 : 2.6, ease: 'linear' }}
          style={{ offsetPath: `path("${path}")` }}
        />
      )}
    </g>
  );
}
