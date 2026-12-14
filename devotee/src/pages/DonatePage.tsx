import { OfferingReview, downloadOffering, useOfferingDetails, type DemoMethod } from '@/components/temple/OfferingReview';
import { EventOffering } from '@/components/temple/EventOffering';
import type { TempleEvent } from '@shared/index';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { ArrowRight, BookOpen, Check, Download, HandHeart, Landmark, Utensils } from 'lucide-react';
import {
  DONATION_CAUSES,
  DONATION_PRESETS,
  TEMPLE,
  formatINR,
  formatINRCompact,
  type Donation,
  type DonationType,
} from '@shared/index';
import { submitDonation } from '@/lib/services';
import { useLocalisedField } from '@/hooks';
import { useBookingStore } from '@/store/bookingStore';
import { Button, Card, CardTitle, Input, ProgressBar } from '@/components/ui';
import { KolamDivider } from '@/components/common';
import { OfferingHeader } from '@/components/temple/OfferingHeader';
import { cn } from '@/lib/cn';
import { dateLocale } from '@/i18n';

interface FormValues {
  donorName: string;
  phone: string;
  email: string;
}

const CAUSE_ICONS = { construction: Landmark, annadanam: Utensils, education: BookOpen, hundi: HandHeart };

export default function DonatePage() {
  return <EventOffering page={DonateForm} />;
}

export function DonateForm({ event, embedded = false }: { event?: TempleEvent; embedded?: boolean }) {
  const { t } = useTranslation();
  const localised = useLocalisedField();
  const setDonation = useBookingStore((s) => s.setDonation);

  const [cause, setCause] = useState<DonationType>('construction');
  const [amount, setAmount] = useState(1001);
  const [customAmount, setCustomAmount] = useState<string | null>(null);
  const contact = useOfferingDetails();
  const [review, setReview] = useState<FormValues | null>(null);
  const [receipt, setReceipt] = useState<Donation | null>(null);

  const form = useForm<FormValues>({
    mode: 'onTouched',
    defaultValues: { donorName: contact.name, phone: contact.phone, email: '' },
  });

  const enteredAmount = customAmount === null ? amount : /^\d+$/.test(customAmount) ? Number(customAmount) : 0;
  const effectiveAmount = Number.isSafeInteger(enteredAmount) && enteredAmount > 0 ? enteredAmount : 0;
  const activeCause = event ?? DONATION_CAUSES.find((item) => item.id === cause);

  const causeName = activeCause ? localised(activeCause, 'name') : cause;
  useEffect(() => {
    if (receipt) document.getElementById('donation-receipt')?.scrollIntoView({ block: 'start' });
  }, [receipt]);

  function downloadReceipt(donation: Donation) {
    const details = [
      t('offering.demoReceipt'),
      TEMPLE.name,
      `${t('donate.receiptNo')}: ${donation.receiptNumber}`,
      `${t('offering.total')}: ${formatINR(donation.amount)}`,
      `${t('donate.name')}: ${donation.donorName}`,
      `${t('seva.selectDate')}: ${donation.date.toLocaleDateString(dateLocale)}`,
      `${t('offering.selectedCause')}: ${causeName}`,
      `${t('donate.method')}: ${donation.paymentMethod === 'upi' ? 'UPI' : t('darshan.card')}`,
      t('offering.donateComplete'),
    ];
    downloadOffering(donation.receiptNumber, details);
  }

  async function confirm(method: DemoMethod) {
    if (!review || !effectiveAmount) return;
    const values = review;
    const result = await submitDonation({
      donorName: values.donorName.trim(),
      phone: values.phone,
      email: values.email || undefined,
      amount: effectiveAmount,
      type: event ? (event.type === 'annadanam' ? 'annadanam' : 'general') : cause,
      eventId: event?.id,
      paymentMethod: method,
    });
    setDonation(result);
    setReceipt(result);
    toast.success(t('donate.success'));
    setReview(null);
  }

  if (receipt) {
    return (
      <>
        {!embedded && <OfferingHeader kind="donate" event={event} />}
        <div id="donation-receipt" className="container-page max-w-xl scroll-mt-24 py-10">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="space-y-5">
              <div className="text-center">
                <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-temple-green/15 text-temple-green">
                  <Check className="h-7 w-7" aria-hidden />
                </div>
                <CardTitle className="text-xl">{t('donate.success')}</CardTitle>
                <p className="mt-1 text-sm text-ink-soft">{t('offering.donateComplete')}</p>
              </div>

              <Receipt donation={receipt} causeName={causeName} />

              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  variant="outline"
                  fullWidth
                  leftIcon={<Download className="h-4 w-4" />}
                  onClick={() => downloadReceipt(receipt)}
                >
                  {t('donate.downloadReceipt')}
                </Button>
                <Button
                  fullWidth
                  onClick={() => {
                    setReceipt(null);
                    form.reset();
                    setCustomAmount(null);
                    setAmount(1001);
                  }}
                >
                  {t('donate.donateAgain')}
                </Button>
              </div>
            </Card>
          </motion.div>
        </div>
      </>
    );
  }

  return (
    <>
      {!embedded && <OfferingHeader kind="donate" event={event} />}

      <div className="container-page offering-layout grid items-start gap-5 py-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0 space-y-6">
          {!event && (
            <section className="space-y-4">
              <h2 className="font-display text-xl text-maroon">{t('donate.chooseCause')}</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {DONATION_CAUSES.map((item) => {
                  const active = cause === item.id;
                  const Icon = CAUSE_ICONS[item.id];
                  const pct = item.goal > 0 ? Math.round((item.raised / item.goal) * 100) : 100;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCause(item.id as DonationType)}
                      aria-pressed={active}
                      className={cn(
                        'card flex min-w-0 flex-col gap-3 p-4 text-start transition-shadow hover:shadow-lift [overflow-wrap:anywhere]',
                        active && 'border-temple-deep bg-[#eff7f2] ring-1 ring-temple-deep',
                      )}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span className="grid h-9 w-9 place-items-center rounded-lg bg-temple-gold-100 text-temple-gold-700"><Icon size={18} aria-hidden /></span>
                        {active && <Check size={18} className="text-temple-deep" aria-hidden />}
                      </div>
                      <h3 className="font-display text-base font-semibold text-temple-deep [text-wrap:wrap]">
                        {localised(item, 'name')}
                      </h3>
                      <p className="flex-1 text-sm leading-relaxed text-ink-soft">
                        {localised(item, 'description')}
                      </p>
                      {item.goal > 0 ? (
                        <>
                          <ProgressBar value={item.raised} max={item.goal} label={localised(item, 'name')} />
                          <p className="text-xs text-slate">
                            <strong className="text-maroon">{formatINRCompact(item.raised)}</strong>{' '}
                            {t('donate.raised')} · {formatINRCompact(item.goal)} {t('donate.goal')} ·{' '}
                            {pct}%
                          </p>
                        </>
                      ) : (
                        <p className="text-xs text-slate">
                          <strong className="text-maroon">{formatINRCompact(item.raised)}</strong>{' '}
                          {t('donate.raised')}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          )}
          <section className="offer-amount card space-y-5 p-4 sm:p-6">
            <div className="offer-amount-summary">
              <div className="flex items-center gap-2 text-sm font-semibold"><HandHeart size={18}/>{causeName}</div>
              <strong aria-live="polite" className="num mt-3 block break-all text-4xl text-temple-gold-300">
                {formatINR(effectiveAmount)}
              </strong>
              {event && <p className="mt-2 text-sm text-white/80">{event.date.toLocaleDateString(dateLocale, { dateStyle: 'full' })}</p>}
            </div>
            <h2 className="text-lg font-semibold text-temple-deep">{t('donate.chooseAmount')}</h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {DONATION_PRESETS.map((preset) => {
                const active = customAmount === null && amount === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setAmount(preset);
                      setCustomAmount(null);
                    }}
                    aria-pressed={active}
                    className="offer-choice num flex items-center justify-center gap-1"
                  >
                    {active && <Check size={15}/>}{formatINR(preset)}
                  </button>
                );
              })}
            </div>
            <Input
              label={t('donate.customAmount')}
              inputMode="numeric"
              placeholder="₹ 0"
              error={!effectiveAmount ? t('offering.amountError') : undefined}
              value={customAmount ?? ''}
              onChange={(e) => setCustomAmount(e.target.value)}
            />
          </section>
        </div>

        {/* Donor form */}
        <aside className="offer-panel">
          <div className="space-y-4">
            <header className="offer-head">
              <h2><HandHeart size={16}/>{t('donate.donorDetails')}</h2>
              <div><strong>{causeName}</strong><strong>{formatINR(effectiveAmount)}</strong></div>
            </header>
            <form onSubmit={form.handleSubmit(values => { if (effectiveAmount) setReview(values); })} className="space-y-4" noValidate>
              <Input
                label={t('donate.name')}
                required
                error={form.formState.errors.donorName?.message}
                {...form.register('donorName', { validate: v => !!v.trim() || t('common.required') })}
              />
              <Input
                label={t('donate.phone')}
                type="tel" autoComplete="tel" placeholder={t('darshan.phonePlaceholder')}
                required
                error={form.formState.errors.phone?.message}
                {...form.register('phone', contact.phoneRules)}
              />
              <Input
                label={t('donate.email')}
                type="email"
                hint={t('common.optional')}
                error={form.formState.errors.email?.message}
                {...form.register('email', {
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: t('account.emailInvalid') },
                })}
              />

              <Button type="submit" fullWidth disabled={!effectiveAmount} rightIcon={<ArrowRight size={16}/>}
                className="h-auto min-h-11 whitespace-normal py-2">
                {t('offering.reviewGift')} · {formatINR(effectiveAmount)}
              </Button>
            </form>
          </div>
          {review && <OfferingReview title={t('offering.reviewGift')} name={review.donorName.trim()}
            phone={review.phone} amount={effectiveAmount} onEdit={() => setReview(null)} onConfirm={confirm}
            details={[
              [t('offering.selectedCause'), causeName],
              [t('donate.email'), review.email],
            ]} />}
        </aside>
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- Receipt */

function Receipt({ donation, causeName }: { donation: Donation; causeName: string }) {
  const { t } = useTranslation();
  return (
    <div className="rounded-xl border border-maroon/15 bg-white p-5">
      <div className="mb-3 text-center">
        <p className="mb-1 text-xs font-semibold text-temple-gold-700">{t('offering.demoReceipt')}</p>
        <p className="font-display text-base text-maroon">{TEMPLE.name}</p>
        <p className="text-xs text-slate">
          {TEMPLE.address.line2} — {TEMPLE.address.pincode}
        </p>
        <KolamDivider className="mx-auto mt-2 h-3 w-24 text-temple-gold" />
      </div>

      <dl className="space-y-2 text-sm">
        <Line label={t('donate.receiptNo')} value={donation.receiptNumber} mono />
        <Line label={t('donate.name')} value={donation.donorName} />
        <Line
          label={t('seva.selectDate')}
          value={donation.date.toLocaleDateString(dateLocale, {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        />
        <Line label={t('offering.selectedCause')} value={causeName} />
        <Line label={t('donate.method')} value={donation.paymentMethod === 'upi' ? 'UPI' : t('darshan.card')} mono />
      </dl>

      <div className="mt-4 flex items-baseline justify-between border-t border-maroon/10 pt-3">
        <span className="text-sm text-slate">{t('offering.total')}</span>
        <span className="font-display text-2xl text-maroon">{formatINR(donation.amount)}</span>
      </div>

    </div>
  );
}

function Line({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-slate">{label}</dt>
      <dd className={cn('num font-medium capitalize text-charcoal', mono && 'code normal-case')}>
        {value}
      </dd>
    </div>
  );
}
