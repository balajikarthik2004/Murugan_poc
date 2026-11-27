import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Search,
  X,
} from 'lucide-react';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table';
import { cn } from '@/lib/cn';

export { TempleLogo } from './TempleLogo';

/* ----------------------------------------------------------------- Button */

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
type Size = 'xs' | 'sm' | 'md';

const VARIANTS: Record<Variant, string> = {
  // Temple Green is the committing action; Saffron Gold is reserved for
  // highlights so it keeps its meaning when it appears on a chart or a badge.
  primary:
    'bg-temple-deep text-white font-semibold shadow-panel hover:bg-temple-deep-700 active:bg-temple-deep-900',
  secondary:
    'bg-white text-ink font-medium border border-admin-border shadow-panel hover:bg-admin-navy hover:border-admin-border-strong',
  ghost: 'text-ink-soft font-medium hover:bg-admin-accent hover:text-ink',
  danger:
    'bg-temple-crimson text-white font-semibold shadow-panel hover:bg-temple-crimson-700',
  outline:
    'border border-admin-border-strong text-ink-soft font-medium hover:border-temple-deep hover:text-temple-deep',
};

const SIZES: Record<Size, string> = {
  xs: 'h-7 px-2.5 text-2xs gap-1',
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', size = 'sm', loading, fullWidth, leftIcon, children, className, disabled, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap rounded-lg transition-all duration-150',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-temple-gold focus-visible:ring-offset-2',
        'disabled:cursor-not-allowed disabled:opacity-45',
        VARIANTS[variant],
        SIZES[size],
        fullWidth && 'w-full',
        className,
      )}
      {...rest}
    >
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : leftIcon}
      {children}
    </button>
  );
});

/* ------------------------------------------------------------------ Panel */

export function Panel({
  title,
  action,
  children,
  className,
  bodyClassName,
}: {
  title?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn('panel', className)}>
      {(title || action) && (
        <header className="panel-header">
          {typeof title === 'string' ? (
            <h2 className="font-display text-sm font-semibold tracking-tight text-ink">{title}</h2>
          ) : (
            title
          )}
          {action}
        </header>
      )}
      <div className={cn('p-4', bodyClassName)}>{children}</div>
    </section>
  );
}

/* ------------------------------------------------------------------ Badge */

type Tone = 'gold' | 'green' | 'saffron' | 'crimson' | 'neutral' | 'blue';

/* Tinted chips. Text uses the darker end of each ramp so every tone clears
   4.5:1 on its own tint — colour is never the only signal, but it must be legible. */
const TONES: Record<Tone, string> = {
  gold: 'bg-temple-gold-100 text-temple-gold-700 ring-1 ring-temple-gold/35',
  green: 'bg-temple-green-100 text-temple-green-700 ring-1 ring-temple-green/30',
  saffron: 'bg-temple-saffron-100 text-temple-saffron ring-1 ring-temple-saffron/30',
  crimson: 'bg-temple-crimson-100 text-temple-crimson-700 ring-1 ring-temple-crimson/30',
  neutral: 'bg-admin-accent text-ink-soft ring-1 ring-admin-border-strong',
  blue: 'bg-temple-deep/8 text-temple-deep ring-1 ring-temple-deep/20',
};

export function Badge({
  children,
  tone = 'neutral',
  className,
  icon,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
  icon?: ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-2xs font-semibold',
        TONES[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}

/** Live indicator with a pulsing dot. */
export function LiveDot({
  label = 'LIVE',
  tone = 'green',
  className,
}: {
  label?: string;
  tone?: Tone;
  className?: string;
}) {
  const color = {
    crimson: 'bg-temple-crimson',
    green: 'bg-temple-green',
    gold: 'bg-temple-gold',
    saffron: 'bg-temple-saffron',
    neutral: 'bg-ink-mute',
    blue: 'bg-temple-deep',
  }[tone];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-temple-green/25 bg-temple-green-100',
        'px-2 py-0.5 text-2xs font-bold uppercase tracking-wider text-temple-green-700',
        tone !== 'green' && 'border-admin-border-strong bg-admin-accent text-ink-soft',
        className,
      )}
    >
      <span className="relative flex h-1.5 w-1.5">
        <span className={cn('absolute inline-flex h-full w-full animate-pulse-ring rounded-full', color)} />
        <span className={cn('relative inline-flex h-1.5 w-1.5 rounded-full', color)} />
      </span>
      {label}
    </span>
  );
}

/* --------------------------------------------------------------- StatCard */

export function StatCard({
  label,
  value,
  unit,
  delta,
  tone = 'neutral',
  icon,
  footer,
  onClick,
}: {
  label: string;
  value: string | number;
  unit?: string;
  delta?: { value: string; direction: 'up' | 'down' | 'flat' };
  tone?: Tone;
  icon?: ReactNode;
  footer?: ReactNode;
  onClick?: () => void;
}) {
  const Tag = onClick ? 'button' : 'div';

  // A tinted accent rail on the left edge carries the tone, so the number
  // itself stays ink-black and readable at a glance from across a room.
  const rail = {
    gold: 'bg-temple-gold',
    green: 'bg-temple-green',
    saffron: 'bg-temple-saffron',
    crimson: 'bg-temple-crimson',
    neutral: 'bg-temple-deep',
    blue: 'bg-temple-deep',
  }[tone];

  const iconTint = {
    gold: 'bg-temple-gold-100 text-temple-gold-700',
    green: 'bg-temple-green-100 text-temple-green-700',
    saffron: 'bg-temple-saffron-100 text-temple-saffron',
    crimson: 'bg-temple-crimson-100 text-temple-crimson-700',
    neutral: 'bg-admin-accent text-ink-soft',
    blue: 'bg-temple-deep/8 text-temple-deep',
  }[tone];

  return (
    <Tag
      onClick={onClick}
      className={cn(
        'panel relative flex flex-col gap-3 overflow-hidden p-4 pl-5 text-left',
        onClick && 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-raised',
      )}
    >
      <span className={cn('absolute inset-y-0 left-0 w-1', rail)} aria-hidden />

      <div className="flex items-start justify-between gap-3">
        <span className="stat-label">{label}</span>
        {icon && (
          <span className={cn('grid h-7 w-7 shrink-0 place-items-center rounded-lg', iconTint)}>
            {icon}
          </span>
        )}
      </div>

      <div className="flex items-baseline gap-1.5">
        <span className="stat-value">{value}</span>
        {unit && <span className="text-xs font-medium text-ink-mute">{unit}</span>}
      </div>

      {delta && (
        <span
          className={cn(
            'inline-flex w-fit items-center gap-1 rounded-md px-1.5 py-0.5 text-2xs font-semibold',
            delta.direction === 'up'
              ? 'bg-temple-crimson-100 text-temple-crimson-700'
              : delta.direction === 'down'
                ? 'bg-temple-green-100 text-temple-green-700'
                : 'bg-admin-accent text-ink-mute',
          )}
        >
          {delta.direction === 'up' && <ArrowUp className="h-3 w-3" aria-hidden />}
          {delta.direction === 'down' && <ArrowDown className="h-3 w-3" aria-hidden />}
          {delta.value}
        </span>
      )}

      {footer}
    </Tag>
  );
}

/* ----------------------------------------------------------------- Inputs */

const CONTROL =
  'w-full rounded-lg border border-admin-border-strong bg-white px-3 py-2 text-sm text-ink ' +
  'shadow-[inset_0_1px_2px_rgba(11,48,38,0.04)] placeholder:text-ink-mute transition-all ' +
  'focus:border-temple-deep focus:outline-none focus:ring-2 focus:ring-temple-deep/15 ' +
  'disabled:cursor-not-allowed disabled:bg-admin-accent disabled:opacity-70';

interface FieldProps {
  label?: string;
  error?: string;
  hint?: string;
  className?: string;
}

function Field({
  label,
  error,
  hint,
  htmlFor,
  children,
  className,
}: FieldProps & { htmlFor: string; children: ReactNode }) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      {label && (
        <label htmlFor={htmlFor} className="text-2xs font-semibold uppercase tracking-wider text-ink-mute">
          {label}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-2xs text-slate">{hint}</p>}
      {error && (
        <p className="text-2xs font-medium text-temple-crimson" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function Input({
  label,
  error,
  hint,
  className,
  ...rest
}: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <Field label={label} error={error} hint={hint} htmlFor={id} className={className}>
      <input id={id} aria-invalid={Boolean(error)} className={cn(CONTROL, error && 'border-temple-crimson')} {...rest} />
    </Field>
  );
}

export function Select({
  label,
  error,
  hint,
  className,
  children,
  ...rest
}: FieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <Field label={label} error={error} hint={hint} htmlFor={id} className={className}>
      <select id={id} className={cn(CONTROL, error && 'border-temple-crimson')} {...rest}>
        {children}
      </select>
    </Field>
  );
}

export function Textarea({
  label,
  error,
  hint,
  className,
  ...rest
}: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <Field label={label} error={error} hint={hint} htmlFor={id} className={className}>
      <textarea id={id} className={cn(CONTROL, 'min-h-[6rem] resize-y')} {...rest} />
    </Field>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
  description,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
  description?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className="flex w-full items-center justify-between gap-3 rounded-md px-2 py-2 text-left hover:bg-admin-accent/40"
    >
      <span>
        <span className="block text-xs font-medium text-ink">{label}</span>
        {description && <span className="block text-2xs text-slate">{description}</span>}
      </span>
      <span
        className={cn(
          'relative h-5 w-9 shrink-0 rounded-full transition-colors',
          checked ? 'bg-temple-green' : 'bg-admin-border-strong',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-panel transition-transform',
            checked ? 'translate-x-[1.125rem]' : 'translate-x-0.5',
          )}
        />
      </span>
    </button>
  );
}

/* ------------------------------------------------------------ Modal/Drawer */

export function Modal({
  open,
  onClose,
  title,
  children,
  size = 'md',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: 'md' | 'lg';
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            className="absolute inset-0 bg-temple-deep-900/45 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={cn(
              'panel relative z-10 max-h-[85vh] w-full overflow-y-auto',
              size === 'lg' ? 'max-w-3xl' : 'max-w-lg',
            )}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
          >
            <header className="panel-header sticky top-0 z-10 bg-admin-surface">
              <h2 className="text-sm font-semibold text-ink">{title}</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="rounded p-1 text-slate hover:bg-admin-accent hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </header>
            <div className="p-4">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function Drawer({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50">
          <motion.div
            className="absolute inset-0 bg-temple-deep-900/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="absolute right-0 top-0 h-full w-full max-w-md overflow-y-auto border-l border-admin-border bg-admin-surface"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            <header className="panel-header sticky top-0 z-10 bg-admin-surface">
              <h2 className="text-sm font-semibold text-ink">{title}</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="rounded p-1 text-slate hover:bg-admin-accent hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </header>
            <div className="p-4">{children}</div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/* ------------------------------------------------------------------- Tabs */

const TabsContext = createContext<{ value: string; setValue: (v: string) => void } | null>(null);

export function Tabs({
  defaultValue,
  children,
  className,
}: {
  defaultValue: string;
  children: ReactNode;
  className?: string;
}) {
  const [value, setValue] = useState(defaultValue);
  return (
    <TabsContext.Provider value={{ value, setValue }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabList({ children }: { children: ReactNode }) {
  return (
    <div role="tablist" className="no-scrollbar flex gap-1 overflow-x-auto border-b border-admin-border">
      {children}
    </div>
  );
}

export function Tab({ value, children }: { value: string; children: ReactNode }) {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error('Tab must be used inside Tabs');
  const active = ctx.value === value;
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={() => ctx.setValue(value)}
      className={cn(
        'whitespace-nowrap border-b-2 px-3 py-2 text-xs font-semibold transition-colors',
        active
          ? 'border-temple-gold text-temple-deep'
          : 'border-transparent text-slate hover:border-admin-border-strong hover:text-ink',
      )}
    >
      {children}
    </button>
  );
}

export function TabPanel({ value, children }: { value: string; children: ReactNode }) {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error('TabPanel must be used inside Tabs');
  if (ctx.value !== value) return null;
  return <div role="tabpanel" className="pt-4">{children}</div>;
}

/* -------------------------------------------------------------- Skeletons */

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton h-4 w-full', className)} aria-hidden />;
}

export function ProgressBar({
  value,
  max = 100,
  tone = 'gold',
  className,
  label,
}: {
  value: number;
  max?: number;
  tone?: 'gold' | 'green' | 'saffron' | 'crimson';
  className?: string;
  label?: string;
}) {
  const pct = max === 0 ? 0 : Math.min(100, Math.round((value / max) * 100));
  const fill = {
    gold: 'bg-temple-gold',
    green: 'bg-temple-green',
    saffron: 'bg-temple-saffron',
    crimson: 'bg-temple-crimson',
  }[tone];

  return (
    <div
      className={cn('h-1.5 w-full overflow-hidden rounded-full bg-admin-navy', className)}
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <motion.div
        className={cn('h-full rounded-full', fill)}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.5 }}
      />
    </div>
  );
}

export function EmptyState({ title, body }: { title: string; body?: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5 rounded-lg border border-dashed border-admin-border px-6 py-10 text-center">
      <p className="text-sm font-medium text-ink">{title}</p>
      {body && <p className="max-w-sm text-xs text-slate">{body}</p>}
    </div>
  );
}

/* -------------------------------------------------------------- DataTable */

export function DataTable<T>({
  data,
  columns,
  searchPlaceholder = 'Search',
  pageSize = 12,
  exportName,
  emptyTitle = 'No records',
}: {
  data: T[];
  columns: ColumnDef<T, unknown>[];
  searchPlaceholder?: string;
  pageSize?: number;
  /** When set, a CSV export button appears and downloads under this filename. */
  exportName?: string;
  emptyTitle?: string;
}) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState('');

  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize } },
  });

  const rows = table.getRowModel().rows;

  function exportCsv() {
    if (!exportName) return;
    const headers = table
      .getAllLeafColumns()
      .map((col) => String(col.columnDef.header ?? col.id));
    const lines = [headers.join(',')];

    for (const row of table.getFilteredRowModel().rows) {
      const cells = row.getAllCells().map((cell) => {
        const value = cell.getValue();
        const text =
          value instanceof Date
            ? value.toISOString()
            : value === null || value === undefined
              ? ''
              : String(value);
        return `"${text.replace(/"/g, '""')}"`;
      });
      lines.push(cells.join(','));
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${exportName}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative max-w-xs flex-1">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate"
            aria-hidden
          />
          <input
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className={cn(CONTROL, 'py-1.5 pl-8 text-xs')}
          />
        </div>
        {exportName && (
          <Button size="sm" variant="outline" leftIcon={<Download className="h-3.5 w-3.5" />} onClick={exportCsv}>
            CSV
          </Button>
        )}
      </div>

      <div className="overflow-x-auto rounded-lg border border-admin-border">
        <table className="data-table">
          <thead>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => {
                  const sortable = header.column.getCanSort();
                  const dir = header.column.getIsSorted();
                  return (
                    <th key={header.id} scope="col">
                      {sortable ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className="inline-flex items-center gap-1 hover:text-ink"
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {dir === 'asc' && <ArrowUp className="h-3 w-3" aria-hidden />}
                          {dir === 'desc' && <ArrowDown className="h-3 w-3" aria-hidden />}
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={table.getAllLeafColumns().length} className="px-3 py-8 text-center text-slate">
                  {emptyTitle}
                </td>
              </tr>
            )}
            {rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {table.getPageCount() > 1 && (
        <div className="flex items-center justify-between text-2xs text-slate">
          <span>
            Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()} ·{' '}
            {table.getFilteredRowModel().rows.length} rows
          </span>
          <div className="flex gap-1">
            <Button
              size="xs"
              variant="outline"
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.previousPage()}
              aria-label="Previous page"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden />
            </Button>
            <Button
              size="xs"
              variant="outline"
              disabled={!table.getCanNextPage()}
              onClick={() => table.nextPage()}
              aria-label="Next page"
            >
              <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Shared Recharts theme, so no chart carries inline hex. */
export const CHART = {
  grid: 'rgba(11,48,38,0.08)',
  axis: '#6B7B74',
  /* Series order is fixed so the same metric keeps the same colour everywhere.
     Temple Green leads, Saffron Gold is the second series, and Critical Red is
     held back for the genuinely bad number rather than spent as series three. */
  deep: '#0B3026',
  gold: '#D99628',
  green: '#16834A',
  saffron: '#DB6A1E',
  crimson: '#E22E26',
  blue: '#3E8E8E',
  tooltip: {
    backgroundColor: '#0B3026',
    border: 'none',
    borderRadius: 10,
    fontSize: 11,
    padding: '8px 10px',
    color: '#FAF7F1',
    boxShadow: '0 16px 40px -16px rgba(11,48,38,0.45)',
  } as const,
};

export function useChartPalette() {
  return useMemo(
    () => [CHART.deep, CHART.gold, CHART.green, CHART.blue, CHART.saffron, CHART.crimson],
    [],
  );
}
