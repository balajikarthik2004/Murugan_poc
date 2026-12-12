import { useTranslation } from 'react-i18next';
import { DARSHAN_OPTIONS, to12Hour, type DarshanKind } from '@shared/index';

const kinds = Object.keys(DARSHAN_OPTIONS) as DarshanKind[];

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
