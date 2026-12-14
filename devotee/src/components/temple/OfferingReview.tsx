import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Check, CreditCard, ShieldCheck, Smartphone, X } from 'lucide-react';
import { formatINR, maskPhone } from '@shared/index';
import { Button } from '@/components/ui';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import './Offerings.css';

export type DemoMethod = 'upi' | 'online';

export function useOfferingDetails() {
  const { t } = useTranslation();
  const profile = useDevoteeAuthStore(state => state.profile);
  const normalize = (value: string) => value.trim().replace(/[\s()-]/g, '').replace(/^\+?91(?=\d{10}$)/, '');
  return {
    name: profile?.name ?? '',
    phone: normalize(profile?.phone ?? ''),
    phoneRules: {
      setValueAs: normalize,
      required: t('darshan.mobileRequired'),
      validate: {
        digits: (value: string) => /^\d+$/.test(value) || t('darshan.mobileDigits'),
        length: (value: string) => value.length === 10 || t('darshan.mobileLength'),
        prefix: (value: string) => /^[6-9]/.test(value) || t('darshan.mobilePrefix'),
      },
    },
  };
}

export function downloadOffering(reference: string, lines: string[]) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }));
  link.download = 'demo-' + reference.replace(/[^\w-]/g, '-') + '.txt';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function OfferingReview({ title, details, name, phone, amount, onEdit, onConfirm }: {
  title: string;
  details: [string, string][];
  name: string;
  phone: string;
  amount: number;
  onEdit: () => void;
  onConfirm: (method: DemoMethod) => Promise<void>;
}) {
  const { t } = useTranslation();
  const dialog = useRef<HTMLDialogElement>(null);
  const [method, choose] = useState<DemoMethod>('upi');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  async function submit() {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      await onConfirm(method);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="offering-review-title" className="offering-review no-scrollbar"
      onCancel={e => { e.preventDefault(); if (!busy) onEdit(); }}>
      <header className="flex items-center justify-between gap-3 bg-temple-deep p-5 text-white">
        <div>
          <p className="mb-1 text-xs font-semibold text-temple-gold-300">{t('darshan.demoCheckout')}</p>
          <h2 id="offering-review-title" className="text-xl font-bold text-white">{title}</h2>
        </div>
        <button aria-label={t('common.close')} disabled={busy} onClick={onEdit} className="rounded-full bg-white/10 p-2"><X size={18}/></button>
      </header>
      <div className="space-y-4 p-5">
        <dl className="space-y-2 text-sm">
          {[[t('darshan.name'), name], [t('darshan.phone'), maskPhone(phone)], ...details].filter(([, value]) => value).map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-ink-soft">{label}</dt>
              <dd className="min-w-0 break-words text-right font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <fieldset disabled={busy}>
          <legend className="mb-2 text-sm font-semibold">{t('donate.method')}</legend>
          <div className="grid grid-cols-2 gap-2">
            {(['upi', 'online'] as const).map(id => (
              <button key={id} type="button" aria-pressed={method === id} onClick={() => choose(id)}
                className="offer-choice flex items-center justify-center gap-2">
                {id === 'upi' ? <Smartphone size={17}/> : <CreditCard size={17}/>}
                {id === 'upi' ? 'UPI' : t('darshan.card')}
                {id === method && <Check size={15}/>}
              </button>
            ))}
          </div>
        </fieldset>
        <p className="flex gap-2 text-xs leading-relaxed text-ink-soft">
          <ShieldCheck size={16} className="shrink-0"/>{t('darshan.simulated')}
        </p>
        {failed && <p role="alert" className="text-sm text-temple-crimson">{t('offering.failed')}</p>}
        <Button fullWidth loading={busy} onClick={submit} rightIcon={!busy && <ArrowRight size={16}/>}>
          {busy ? t('offering.processing') : t('darshan.pay') + ' ' + formatINR(amount)}
        </Button>
        <Button fullWidth variant="outline" disabled={busy} onClick={onEdit}>{t('offering.edit')}</Button>
      </div>
    </dialog>
  );
}
