import { useState, type ReactNode } from 'react';
import { Activity, type LucideIcon } from 'lucide-react';
import {
  AreaChart,
  Area,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
  ReferenceLine,
} from 'recharts';
export const colors = ['#0b3026', '#236379', '#d99628', '#189459', '#c12a23'];
export function Meter({ value, color = colors[0] }: { value: number; color?: string }) {
  return (
    <div className="meter">
      <div style={{ background: color, width: Math.max(0, Math.min(value, 100)) + '%' }} />
    </div>
  );
}
type Metric = [string, ReactNode, string, string, number, LucideIcon?, string?];
export function Metrics({ items }: { items: Metric[] }) {
  return (
    <div className={'tiles ' + (items.length === 5 ? 'five' : '')}>
      {items.map(([label, value, badge, detail, pct, Icon = Activity, color = colors[3]]) => (
        <div key={label} className="box metric">
          <div className="flex items-center gap-2 font-bold">
            <Icon style={{ color, background: color + '13', borderColor: color + '44' }} />
            {label}
          </div>
          <strong>{value}</strong>
          <div className="flex flex-wrap gap-1 items-center">
            {badge && <span className="tag">{badge}</span>}
            {detail}
          </div>
          <Meter value={pct} color={color} />
        </div>
      ))}
    </div>
  );
}
export function Tabs({
  items,
  active,
  select,
}: {
  items: string[];
  active: number;
  select: (i: number) => void;
}) {
  return (
    <div className="switches">
      {items.map((item, i) => (
        <button className="action" key={item} aria-pressed={i === active} onClick={() => select(i)}>
          {item}
        </button>
      ))}
    </div>
  );
}
export function Graph({
  data,
  series,
  threshold,
  height = 280,
}: {
  data: { label: string }[];
  series: string[];
  threshold?: number;
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 16, right: 15, bottom: 5, left: 0 }}>
        <CartesianGrid vertical={false} stroke="#ece6dc" strokeDasharray="4 4" />
        <XAxis dataKey="label" axisLine={false} tickLine={false} minTickGap={8} />
        <YAxis width={46} axisLine={false} tickLine={false} />
        <Tooltip />
        {threshold !== undefined && (
          <ReferenceLine y={threshold} stroke="#da413a" strokeDasharray="4 4" />
        )}
        {series.map((key, i) => (
          <Area
            key={key}
            dataKey={key}
            type="monotone"
            stroke={colors[i]}
            strokeWidth={2.5}
            strokeDasharray={key === 'AI Prediction' ? '5 5' : undefined}
            fill={colors[i]}
            fillOpacity={series.length <= 2 ? 0.12 : 0.025}
            isAnimationActive={false}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}
export function useDemo<T>(key: string, initial: T) {
  const [value, set] = useState<T>(() => {
    try {
      return JSON.parse(sessionStorage.getItem('amt.' + key) ?? 'null') ?? initial;
    } catch {
      return initial;
    }
  });
  function save(next: T) {
    set(next);
    try {
      sessionStorage.setItem('amt.' + key, JSON.stringify(next));
    } catch {
      /* Session storage is optional */
    }
  }
  return [value, save] as const;
}
export function Ledger({
  title,
  headers,
  rows,
  action,
}: {
  title: string;
  headers: string[];
  rows: ReactNode[][];
  action?: ReactNode;
}) {
  return (
    <section className="box">
      <div className="row mb-4">
        <h3>{title}</h3>
        {action}
      </div>
      <div className="overflow-auto">
        <table className="ledger">
          <thead>
            <tr>
              {headers.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {r.map((v, j) => (
                  <td key={j}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="p-4">No matching records</p>}
      </div>
    </section>
  );
}
