import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { BookOpen, Check, Download, HandHeart, Landmark, ShieldCheck, Utensils } from 'lucide-react';
import {
  DONATION_CAUSES,
  DONATION_PRESETS,
  TEMPLE,
  formatINR,
  formatINRCompact,
  type Donation,
  type DonationType,
  type PaymentMethod,
} from '@shared/index';
import { submitDonation } from '@/lib/services';
import { useLocalisedField } from '@/hooks';
import { useBookingStore } from '@/store/bookingStore';
import { Badge, Button, Card, CardTitle, Input, ProgressBar } from '@/components/ui';
import { KolamDivider, ToggleRow } from '@/components/common';
import { OfferingHeader } from '@/components/temple/OfferingHeader';
import { cn } from '@/lib/cn';
import { dateLocale } from '@/i18n';

interface FormValues {
  donorName: string;
  phone: string;
  email: string;
  panNumber: string;
}

const CAUSE_ICONS = { construction: Landmark, annadanam: Utensils, education: BookOpen, hundi: HandHeart };

export default function DonatePage() {
  const { t } = useTranslation();
  const localised = useLocalisedField();
  const setDonation = useBookingStore((s) => s.setDonation);

  const [cause, setCause] = useState<DonationType>('construction');
  const [amount, setAmount] = useState(1001);
  const [customAmount, setCustomAmount] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('upi');
  const [want80G, setWant80G] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [receipt, setReceipt] = useState<Donation | null>(null);

  const form = useForm<FormValues>({
    defaultValues: { donorName: '', phone: '', email: '', panNumber: '' },
  });

  const enteredAmount = customAmount ? Number(customAmount) : amount;
  const effectiveAmount = Number.isSafeInteger(enteredAmount) && enteredAmount > 0 ? enteredAmount : 0;
  const activeCause = DONATION_CAUSES.find((item) => item.id === cause);

  function downloadReceipt(donation: Donation) {
    const details = [
      t('offering.demoReceipt'),
      TEMPLE.name,
      `${t('donate.receiptNo')}: ${donation.receiptNumber}`,
      `${t('offering.total')}: ${formatINR(donation.amount)}`,
      `${t('donate.name')}: ${donation.donorName}`,
      `${t('seva.selectDate')}: ${donation.date.toLocaleDateString(dateLocale)}`,
      `${t('offering.selectedCause')}: ${activeCause ? localised(activeCause, 'name') : donation.type}`,
      t('offering.donateComplete'),
    ];
    const url = URL.createObjectURL(new Blob([details.join('\n')], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `demo-donation-${donation.receiptNumber}.txt`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function onSubmit(values: FormValues) {
    if (!effectiveAmount || effectiveAmount < 1) {
      toast.error(t('donate.chooseAmount'));
      return;
    }
    setProcessing(true);
    try {
      const result = await submitDonation({
        donorName: values.donorName,
        phone: values.phone,
        email: values.email || undefined,
        amount: effectiveAmount,
        type: cause,
        paymentMethod: method,
        is80G: want80G,
        panNumber: want80G ? values.panNumber : undefined,
      });
      setDonation(result);
      setReceipt(result);
      toast.success(t('donate.success'));
    } catch {
      toast.error(t('offering.failed'));
    } finally {
      setProcessing(false);
    }
  }

  if (receipt) {
    return (
      <>
        <OfferingHeader kind="donate" />
        <div className="container-page max-w-xl py-10">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="space-y-5">
              <div className="text-center">
                <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-temple-green/15 text-temple-green">
                  <Check className="h-7 w-7" aria-hidden />
                </div>
                <CardTitle className="text-xl">{t('donate.success')}</CardTitle>
                <p className="mt-1 text-sm text-ink-soft">{t('offering.donateComplete')}</p>
              </div>

              <Receipt donation={receipt} />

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
                    setCustomAmount('');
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
      <OfferingHeader kind="donate" />

      <div className="container-page grid items-start gap-6 py-6 sm:py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <div className="min-w-0 space-y-6">
          {/* Causes */}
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
                      active && 'border-temple-gold-600 bg-temple-gold-100/50 ring-1 ring-temple-gold-600',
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

          {/* Amount */}
          <section className="card space-y-4 p-4 sm:p-5">
            <h2 className="font-display text-xl text-maroon">{t('donate.chooseAmount')}</h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {DONATION_PRESETS.map((preset) => {
                const active = !customAmount && amount === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setAmount(preset);
                      setCustomAmount('');
                    }}
                    aria-pressed={active}
                    className={cn(
                      'rounded-xl border-2 py-3 font-display text-lg transition-colors',
                      active
                        ? 'border-temple-gold bg-temple-gold/10 text-maroon'
                        : 'border-maroon/10 text-charcoal hover:border-temple-gold/50',
                    )}
                  >
                    {formatINR(preset)}
                  </button>
                );
              })}
            </div>
            <Input
              label={t('donate.customAmount')}
              inputMode="numeric"
              placeholder="₹"
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value.replace(/\D/g, ''))}
            />
          </section>
        </div>

        {/* Donor form */}
        <aside className="min-w-0">
          <Card className="space-y-4 lg:sticky lg:top-24">
            <h2 className="text-lg font-semibold">{t('donate.donorDetails')}</h2>
            {activeCause && <div className="rounded-xl border border-line bg-ivory px-3.5 py-3">
              <p className="text-xs text-ink-soft">{t('offering.selectedCause')}</p>
              <p className="mt-1 text-sm font-semibold text-temple-deep">{localised(activeCause, 'name')}</p>
            </div>}

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <Input
                label={t('donate.name')}
                required
                error={form.formState.errors.donorName?.message}
                {...form.register('donorName', { required: t('common.required') })}
              />
              <Input
                label={t('donate.phone')}
                inputMode="numeric"
                required
                error={form.formState.errors.phone?.message}
                {...form.register('phone', {
                  required: t('common.required'),
                  pattern: { value: /^[6-9]\d{9}$/, message: t('darshan.phonePlaceholder') },
                })}
              />
              <Input
                label={t('donate.email')}
                type="email"
                hint={t('common.optional')}
                {...form.register('email')}
              />

              <div className="rounded-lg bg-ivory p-1">
                <ToggleRow
                  label={t('donate.want80G')}
                  checked={want80G}
                  onChange={() => setWant80G((v) => !v)}
                />
              </div>

              {want80G && (
                <Input
                  label={t('donate.pan')}
                  hint={t('offering.samplePan')}
                  required
                  error={form.formState.errors.panNumber?.message}
                  {...form.register('panNumber', {
                    required: want80G ? t('common.required') : false,
                    pattern: {
                      value: /^[A-Z]{5}\d{4}[A-Z]$/i,
                      message: 'ABCDE1234F',
                    },
                  })}
                />
              )}

              <div>
                <p className="mb-2 text-sm font-semibold text-charcoal">{t('donate.method')}</p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'upi' as const, label: t('donate.methodUpi') },
                      { id: 'online' as const, label: t('donate.methodCard') },
                    ]
                  ).map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setMethod(option.id)}
                      aria-pressed={method === option.id}
                      className={cn(
                        'rounded-lg border-2 py-2.5 text-sm font-medium transition-colors',
                        method === option.id
                          ? 'border-temple-gold bg-temple-gold/10 text-maroon'
                          : 'border-maroon/10 text-charcoal hover:border-temple-gold/50',
                      )}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-baseline justify-between rounded-lg bg-maroon-gradient p-3 text-ivory">
                <span className="text-sm text-ivory/85">{t('offering.total')}</span>
                <span className="font-display text-xl text-temple-gold">
                  {formatINR(effectiveAmount || 0)}
                </span>
              </div>

              <Button type="submit" fullWidth loading={processing} className="h-auto min-h-11 whitespace-normal py-2">
                {processing ? t('donate.processing') : t('offering.payDemo')}
              </Button>

              <p className="flex items-start gap-1.5 text-xs text-slate">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-temple-green" aria-hidden />
                {t('offering.sampleTax')}
              </p>
            </form>
          </Card>
        </aside>
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- Receipt */

function Receipt({ donation }: { donation: Donation }) {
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
          label="Date"
          value={donation.date.toLocaleDateString(dateLocale, {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        />
        <Line label={t('donate.chooseCause')} value={donation.type} />
        <Line label={t('donate.method')} value={donation.paymentMethod.toUpperCase()} mono />
        {donation.panNumber && <Line label={t('donate.pan')} value={donation.panNumber} mono />}
      </dl>

      <div className="mt-4 flex items-baseline justify-between border-t border-maroon/10 pt-3">
        <span className="text-sm text-slate">{t('offering.total')}</span>
        <span className="font-display text-2xl text-maroon">{formatINR(donation.amount)}</span>
      </div>

      {donation.is80G && (
        <Badge tone="green" className="mt-3" icon={<ShieldCheck className="h-3 w-3" />}>
          80G
        </Badge>
      )}
    </div>
  );
}

function Line({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-slate">{label}</dt>
      <dd className={cn('font-medium capitalize text-charcoal', mono && 'font-mono normal-case')}>
        {value}
      </dd>
    </div>
  );
}
