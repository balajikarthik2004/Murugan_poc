import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, X } from 'lucide-react';
import { cn } from '@/lib/cn';

export { Button, ButtonLink } from './Button';

/* ------------------------------------------------------------------- Card */

export function Card({
  children,
  className,
  as: Tag = 'div',
}: {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'section' | 'article' | 'li';
}) {
  return <Tag className={cn('card p-5 sm:p-6', className)}>{children}</Tag>;
}

export function CardTitle({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h3 className={cn('font-display text-lg font-semibold text-temple-deep', className)}>
      {children}
    </h3>
  );
}

/* ------------------------------------------------------------------ Badge */

type BadgeTone = 'gold' | 'green' | 'saffron' | 'crimson' | 'neutral' | 'maroon';

/* Each chip uses the dark end of its own ramp for text, so all six clear
   4.5:1 on their tint — the badge never relies on hue alone to be read. */
const BADGE_TONES: Record<BadgeTone, string> = {
  gold: 'bg-temple-gold-100 text-temple-gold-700 ring-1 ring-temple-gold/30',
  green: 'bg-temple-green-100 text-temple-green-700 ring-1 ring-temple-green/25',
  saffron: 'bg-temple-saffron-100 text-temple-saffron ring-1 ring-temple-saffron/30',
  crimson: 'bg-temple-crimson-100 text-temple-crimson-700 ring-1 ring-temple-crimson/25',
  neutral: 'bg-ivory-lo text-ink-soft ring-1 ring-line',
  maroon: 'bg-temple-deep text-ivory ring-1 ring-temple-deep',
};

export function Badge({
  children,
  tone = 'neutral',
  className,
  icon,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
  icon?: ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
        BADGE_TONES[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}

/* -------------------------------------------------------------- LiveBadge */

export function LiveBadge({ label, className }: { label: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-temple-green/25 bg-temple-green-100 px-2.5 py-1',
        'text-xs font-bold uppercase tracking-wide text-temple-green-700',
        className,
      )}
    >
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-temple-green" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-temple-green" />
      </span>
      {label}
    </span>
  );
}

/* ------------------------------------------------------------------ Input */

interface FieldProps {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
}

function FieldShell({
  label,
  error,
  hint,
  required,
  htmlFor,
  children,
  className,
}: FieldProps & { htmlFor: string; children: ReactNode }) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={htmlFor} className="text-sm font-semibold text-charcoal">
        {label}
        {required && <span className="ml-0.5 text-temple-crimson">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-slate">{hint}</p>}
      {error && (
        <p className="flex items-center gap-1 text-xs font-medium text-temple-crimson" role="alert">
          <AlertCircle className="h-3.5 w-3.5" aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}

/* 16px type on controls — anything smaller makes iOS Safari zoom on focus,
   and this site is mostly read on a phone. */
const CONTROL_CLASSES =
  'w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-base text-ink ' +
  'shadow-[inset_0_1px_2px_rgba(11,48,38,0.04)] placeholder:text-ink-mute transition-all ' +
  'focus:border-temple-deep focus:outline-none focus:ring-2 focus:ring-temple-deep/15 ' +
  'disabled:cursor-not-allowed disabled:bg-ivory-lo';

export const Input = forwardRef<
  HTMLInputElement,
  FieldProps & InputHTMLAttributes<HTMLInputElement>
>(function Input({ label, error, hint, className, ...rest }, ref) {
  const id = useId();
  return (
    <FieldShell
      label={label}
      error={error}
      hint={hint}
      required={rest.required}
      htmlFor={id}
      className={className}
    >
      <input
        id={id}
        ref={ref}
        aria-invalid={Boolean(error)}
        className={cn(CONTROL_CLASSES, error && 'border-temple-crimson')}
        {...rest}
      />
    </FieldShell>
  );
});

export const Select = forwardRef<
  HTMLSelectElement,
  FieldProps & SelectHTMLAttributes<HTMLSelectElement>
>(function Select({ label, error, hint, className, children, ...rest }, ref) {
  const id = useId();
  return (
    <FieldShell
      label={label}
      error={error}
      hint={hint}
      required={rest.required}
      htmlFor={id}
      className={className}
    >
      <select
        id={id}
        ref={ref}
        aria-invalid={Boolean(error)}
        className={cn(CONTROL_CLASSES, error && 'border-temple-crimson')}
        {...rest}
      >
        {children}
      </select>
    </FieldShell>
  );
});

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>
>(function Textarea({ label, error, hint, className, ...rest }, ref) {
  const id = useId();
  return (
    <FieldShell
      label={label}
      error={error}
      hint={hint}
      required={rest.required}
      htmlFor={id}
      className={className}
    >
      <textarea
        id={id}
        ref={ref}
        aria-invalid={Boolean(error)}
        className={cn(CONTROL_CLASSES, 'min-h-[7rem] resize-y', error && 'border-temple-crimson')}
        {...rest}
      />
    </FieldShell>
  );
});

/* ------------------------------------------------------------------ Modal */

export function Modal({
  open,
  onClose,
  title,
  children,
  closeLabel = 'Close',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  closeLabel?: string;
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
          <motion.div
            className="absolute inset-0 bg-temple-deep-900/55 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="relative z-10 max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-line bg-ivory-hi p-5 shadow-float sm:rounded-2xl sm:p-6"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <h2 className="font-display text-xl font-semibold text-temple-deep">{title}</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label={closeLabel}
                className="rounded-full p-1.5 text-ink-mute transition-colors hover:bg-temple-deep/10 hover:text-temple-deep"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/* ------------------------------------------------------------------- Tabs */

interface TabsContextValue {
  value: string;
  setValue: (value: string) => void;
}
const TabsContext = createContext<TabsContextValue | null>(null);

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

export function TabList({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      role="tablist"
      className={cn('no-scrollbar flex gap-1 overflow-x-auto border-b border-line', className)}
    >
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
        '-mb-px whitespace-nowrap border-b-2 px-3.5 py-2.5 text-sm font-semibold transition-colors',
        active
          ? 'border-temple-gold text-temple-deep'
          : 'border-transparent text-ink-mute hover:border-line-strong hover:text-ink',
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
  return (
    <div role="tabpanel" className="pt-5">
      {children}
    </div>
  );
}

/* --------------------------------------------------------------- Skeleton */

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton h-4 w-full', className)} aria-hidden />;
}

export function SkeletonCard() {
  return (
    <div className="card space-y-3 p-5">
      <Skeleton className="h-5 w-1/3" />
      <Skeleton className="h-3 w-2/3" />
      <Skeleton className="h-24 w-full" />
    </div>
  );
}

/* ---------------------------------------------------------- ProgressMeter */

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
    gold: 'bg-gold-gradient',
    green: 'bg-temple-green',
    saffron: 'bg-temple-saffron',
    crimson: 'bg-temple-crimson',
  }[tone];

  return (
    <div
      className={cn('h-2 w-full overflow-hidden rounded-full bg-ivory-lo', className)}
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
        transition={{ duration: 0.6, ease: 'easeOut' }}
      />
    </div>
  );
}

/* ------------------------------------------------------------ EmptyState */

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon?: ReactNode;
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-maroon/20 px-6 py-12 text-center">
      {icon && <div className="text-temple-gold">{icon}</div>}
      <p className="font-display text-lg text-maroon">{title}</p>
      {body && <p className="max-w-sm text-sm text-slate">{body}</p>}
      {action}
    </div>
  );
}
