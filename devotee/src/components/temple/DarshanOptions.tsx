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
  value?: DarshanKind;
  onChange?: (kind: DarshanKind) => void;
}) {
  const { t } = useTranslation();
  return (
    <fieldset className="min-w-0 text-left text-sm text-temple-deep">
      <legend className="mb-3 text-lg font-semibold">{t('darshan.options')}</legend>
      <div className={`grid gap-2 ${onChange ? '' : 'md:grid-cols-2'}`}>
        {kinds.map((kind) => (
          <label key={kind} className={`flex items-start gap-3 rounded-xl border p-3
            ${onChange ? 'cursor-pointer hover:border-temple-deep' : ''}
            ${value === kind ? 'border-temple-deep bg-ivory' : 'border-line bg-white'}`}>
            {onChange && (
              <input type="radio" name="darshanKind" className="mt-1 accent-temple-deep"
                checked={value === kind} onChange={() => onChange(kind)} />
            )}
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
          </label>
        ))}
      </div>
    </fieldset>
  );
}
