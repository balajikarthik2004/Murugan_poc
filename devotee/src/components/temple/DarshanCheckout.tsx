import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, CreditCard, Landmark, Smartphone, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { DARSHAN_OPTIONS, formatINR, maskPhone, slotLabel, type DarshanToken } from '@shared/index';
import { Button, ButtonLink } from '@/components/ui';
import { bookToken, type BookTokenInput } from '@/lib/services';
import { useBookingStore } from '@/store/bookingStore';
import { dateLocale } from '@/i18n';

function visitDay(date: Date) {
  return date.toLocaleDateString(dateLocale, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 text-sm">
      <dt className="text-ink-soft">{label}</dt>
      <dd className="min-w-0 break-words text-right font-semibold">{value}</dd>
    </div>
  );
}

export function DarshanCheckout({ booking, onEdit, onSuccess }: {
  booking: BookTokenInput;
  onEdit: () => void;
  onSuccess: () => void;
}) {
  const { t } = useTranslation();
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [phase, setPhase] = useState<'review' | 'approve' | 'declined' | 'processing' | 'unavailable'>('review');
  const [method, setMethod] = useState<'upi' | 'card'>('upi');
  const { date, slot, darshanKind, name, phone, count, priority } = booking;
  const price = DARSHAN_OPTIONS[darshanKind].price;
  const total = price * count;
  const busy = phase === 'processing';
  const queue = { regular: 'priorityRegular', senior: 'prioritySenior', vip: 'priorityVip', 'differently-abled': 'priorityDisabled' };
  const methods = [
    { id: 'upi', name: 'UPI', detail: 'devotee@demo', Icon: Smartphone },
    { id: 'card', name: t('darshan.card'), detail: 'Visa •••• 4242', Icon: CreditCard },
  ] as const;
  const instrument = methods.find(m => m.id === method)!;

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);
  useEffect(() => {
    heading.current?.focus();
  }, [phase]);

  async function confirm() {
    if (busy) return;
    setPhase('processing');
    try {
      const token = await bookToken(booking, total ? method : undefined);
      if (!dialog.current?.open) return;
      useBookingStore.getState().setToken(token);
      onSuccess();
    } catch {
      setPhase('unavailable');
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="checkout-title"
      onCancel={event => { event.preventDefault(); if (!busy) onEdit(); }}
      className="no-scrollbar m-auto max-h-[92dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-3xl bg-white text-temple-deep shadow-2xl backdrop:bg-black/55">
      <div className="bg-temple-deep p-5 text-white">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-xs font-semibold text-temple-gold-300">
            <Landmark size={16} />{t('darshan.demoCheckout')}
          </span>
          {!busy && <button type="button" className="rounded-full bg-white/10 p-2" aria-label={t('common.close')} onClick={onEdit}><X size={17}/></button>}
        </div>
        <h2 ref={heading} tabIndex={-1} id="checkout-title" className="mt-2 text-xl font-bold text-white outline-none focus-visible:ring-0 focus-visible:ring-offset-0">
          {t('darshan.' + phase)}
        </h2>
        <p className="mt-1 text-sm text-white/80">{t('darshan.' + darshanKind)}</p>
      </div>
      <div className="space-y-4 p-5">
        {phase === 'review' && (
          <>
            <dl className="space-y-2">
              <Line label={t('darshan.visitDate')} value={visitDay(date)} />
              <Line label={t('darshan.slotTime')} value={slotLabel(slot)} />
              <Line label={t('darshan.name')} value={name} />
              <Line label={t('darshan.phone')} value={maskPhone(phone)} />
              <Line label={t('darshan.priority')} value={t('darshan.' + queue[priority])} />
              <Line label={t('darshan.devotees')} value={count + ' × ' + formatINR(price)} />
            </dl>
            {total > 0 && (
              <fieldset className="grid grid-cols-2 gap-2">
                <legend className="mb-2 text-sm font-semibold">{t('donate.method')}</legend>
                {methods.map(({id, name, detail, Icon}) => (
                  <label key={id} className={`cursor-pointer rounded-xl border p-3 text-sm ${method === id ? 'border-temple-deep bg-[#edf6f0]' : 'border-line'}`}>
                    <span className="flex items-center gap-2 font-semibold">
                      <Icon size={17}/>{name}
                      <input type="radio" name="payment" className="ml-auto accent-temple-deep" checked={method === id} onChange={() => setMethod(id)}/>
                    </span>
                    <span className="mt-1 block text-xs text-ink-soft">{detail}</span>
                  </label>
                ))}
              </fieldset>
            )}
          </>
        )}
        {phase !== 'review' && (
          <div className="space-y-2 text-center text-sm" role="status">
            {total > 0 && <p className="font-semibold">{instrument.name} · {instrument.detail}</p>}
            {phase === 'approve' && <p>{t(method === 'upi' ? 'darshan.upiHint' : 'darshan.cardHint')}</p>}
            {phase === 'declined' && <p>{t('darshan.declinedHint')}</p>}
            {phase === 'unavailable' && <p>{t('darshan.errorSlotFull')}</p>}
          </div>
        )}
        <div className="flex items-center justify-between border-t border-line pt-3 font-semibold">
          {t('darshan.total')}<span className="num text-xl">{total ? formatINR(total) : t('darshan.noFee')}</span>
        </div>
        {total > 0 && <p className="rounded-xl bg-ivory p-3 text-xs text-ink-soft">{t('darshan.simulated')}</p>}
        <div className="grid gap-1">
          {phase === 'review' && <>
            <Button onClick={() => total ? setPhase('approve') : confirm()}>
              {total ? t('darshan.pay') + ' ' + formatINR(total) : t('darshan.bookToken')}
            </Button>
            <Button variant="ghost" onClick={onEdit}>{t('common.back')}</Button>
          </>}
          {phase === 'approve' && <>
            <Button onClick={confirm}>{t('darshan.authorize')} · {formatINR(total)}</Button>
            <Button variant="ghost" onClick={() => setPhase('declined')}>{t('darshan.decline')}</Button>
          </>}
          {busy && <Button loading>{t('darshan.processing')}</Button>}
          {phase === 'declined' && <Button onClick={() => setPhase('review')}>{t('common.retry')}</Button>}
          {phase === 'unavailable' && <Button onClick={onEdit}>{t('common.back')}</Button>}
        </div>
      </div>
    </dialog>
  );
}

export function DarshanReceipt({ token }: { token: DarshanToken }) {
  const { t } = useTranslation();
  const payment = token.mockPayment;
  return (
    <dl className="space-y-2 rounded-2xl bg-ivory p-4 text-left text-temple-deep">
      {token.visitDate && <Line label={t('darshan.visitDate')} value={visitDay(new Date(token.visitDate))} />}
      <Line label={t('darshan.slotTime')} value={token.slotTime} />
      <Line label={t('darshan.name')} value={token.devotee.name} />
      <Line label={t('darshan.devotees')} value={String(token.devotee.count)} />
      {payment ? <>
        <Line label={t('darshan.paidDemo')} value={formatINR(payment.amount) + ' · ' + (payment.method === 'upi' ? 'UPI' : t('darshan.card'))} />
        <div className="flex flex-wrap justify-between gap-x-2 text-xs">
          <dt className="text-ink-soft">{t('darshan.reference')}</dt>
          <dd className="code font-semibold">{payment.reference}</dd>
        </div>
      </> : token.darshanKind === 'free' && <Line label={t('darshan.total')} value={t('darshan.noFee')} />}
    </dl>
  );
}

export function DarshanConfirmation({ token, onReset }: { token: DarshanToken; onReset: () => void }) {
  const { t } = useTranslation();
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    panel.current?.focus();
    panel.current?.scrollIntoView({ block: 'start' });
  }, []);
  return (
    <section ref={panel} tabIndex={-1} aria-labelledby="darshan-confirmed"
      className="mx-auto max-w-lg scroll-mt-24 space-y-4 rounded-3xl bg-white p-4 text-center text-temple-deep outline-none">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-temple-green/15 text-temple-green"><Check /></div>
      <h2 id="darshan-confirmed" className="text-2xl font-bold">{t('darshan.confirmed')}</h2>
      {token.darshanKind && <p>{t('darshan.' + token.darshanKind)}</p>}
      <QRCodeSVG className="mx-auto" value={token.qrCode} size={150} level="M" />
      <p className="code font-bold">{token.tokenNumber}</p>
      <p className="text-sm text-ink-soft">{t('darshan.confirmedBody')}</p>
      <DarshanReceipt token={token} />
      <div className="flex flex-col gap-2 sm:flex-row">
        <ButtonLink fullWidth to="/darshan/status">{t('darshan.viewStatus')}</ButtonLink>
        <Button fullWidth variant="outline" onClick={onReset}>{t('darshan.bookAnother')}</Button>
      </div>
    </section>
  );
}
