import { useTranslation } from 'react-i18next';
import { Check, Moon, Sun } from 'lucide-react';
import { Skeleton } from '@/components/ui';
import { cn } from '@/lib/cn';
import { DARSHAN_OPTIONS, darshanSlots, slotLabel, type TimeSlot, to12Hour, type DarshanKind } from '@shared/index';

const kinds: DarshanKind[] = ['brahma', 'special', 'abhishekam', 'paid', 'free'];

export function DarshanLabel({ kind }: { kind: DarshanKind }) {
  const { t } = useTranslation();
  const { price } = DARSHAN_OPTIONS[kind];
  return (
    <span className="flex flex-wrap justify-between gap-x-3 gap-y-1 font-semibold">
      <span>{t(`darshan.${kind}`)}</span>
      <span className="num">{price ? `₹${price.toLocaleString('en-IN')}` : t('darshan.noFee')}</span>
    </span>
  );
}

export function DarshanOptions({ value, onChange }: {
  value: DarshanKind | null;
  onChange: (kind: DarshanKind | null) => void;
}) {
  const { t } = useTranslation();
  if (value) {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-ivory p-3 text-sm text-temple-deep">
        <div className="min-w-0 flex-1"><DarshanLabel kind={value} /></div>
        <button type="button" className="min-h-10 font-semibold underline underline-offset-4" onClick={() => onChange(null)}>
          {t('darshan.changeKind')}
        </button>
      </div>
    );
  }
  return (
    <fieldset className="min-w-0 text-left text-sm text-temple-deep">
      <legend className="mb-3 text-lg font-semibold">{t('darshan.options')}</legend>
      <div className="grid gap-2">
        {kinds.map((kind) => (
          <button key={kind} type="button" onClick={() => onChange(kind)}
            className="flex items-center gap-3 rounded-xl border border-line bg-white p-3 text-left hover:border-temple-deep hover:bg-ivory">
            <span className="min-w-0 flex-1">
              <DarshanLabel kind={kind} />
              {(kind === 'brahma' || kind === 'special') && (
                <span className="text-xs font-medium text-temple-gold-700">{t('darshan.archanai')}</span>
              )}
              <span className="num mt-1 flex flex-wrap gap-x-4 text-xs text-ink-soft">
                {DARSHAN_OPTIONS[kind].hours.map(({ open, close }) => (
                  <span key={open}>{to12Hour(open)} – {to12Hour(close)}</span>
                ))}
              </span>
            </span>
            <span aria-hidden="true" className="text-xl">›</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function DarshanSlots({ kind, slots, selected, onSelect }: {
  kind: DarshanKind;
  slots: TimeSlot[] | null;
  selected: TimeSlot | null;
  onSelect: (slot: TimeSlot) => void;
}) {
  const { t } = useTranslation();
  const windows = darshanSlots(kind, slots ?? []);
  return (
    <div className={cn('grid gap-3', windows.length > 1 && 'sm:grid-cols-2')} aria-busy={!slots}>
      {windows.map(item => {
        if (!slots) return <Skeleton key={item.startTime} className="h-24 rounded-xl" />;
        const morning = item.startTime < '13:00';
        const Icon = morning ? Sun : Moon;
        const left = item.maxCapacity - item.bookedCount;
        const full = left <= 0 || item.isBlocked;
        const active = selected?.id === item.id;
        return (
          <button
            key={item.id}
            type="button"
            disabled={full}
            aria-pressed={active}
            onClick={() => onSelect(item)}
            className={cn(
              'rounded-xl border p-4 text-left text-temple-deep transition-colors',
              full ? 'cursor-not-allowed border-line bg-ivory-lo/70'
                : active ? 'border-temple-deep bg-[#edf3eb] ring-1 ring-inset ring-temple-deep'
                : 'border-line bg-white hover:border-temple-deep hover:bg-ivory',
            )}
          >
            <span className="flex items-center gap-2 text-xs font-semibold">
              <Icon className="h-4 w-4" aria-hidden />
              {t(morning ? 'darshan.morningSlots' : 'darshan.eveningSlots')}
              {active && <Check className="ml-auto h-4 w-4" aria-hidden />}
            </span>
            <span className="num my-1 block text-base font-semibold">{slotLabel(item)}</span>
            <span className={cn('num text-xs', full ? 'text-temple-crimson' : 'text-ink-soft')}>
              {full ? t('darshan.slotFull') : left + ' ' + t('darshan.slotsLeft')}
            </span>
          </button>
        );
      })}
    </div>
  );
}
