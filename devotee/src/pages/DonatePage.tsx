import { OfferingReview, downloadOffering, useOfferingDetails, type DemoMethod } from '@/components/temple/OfferingReview';
import { EventOffering } from '@/components/temple/EventOffering';
import type { TempleEvent } from '@shared/index';
import {
  forwardRef,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { animate, motion, useInView, useReducedMotion } from 'framer-motion';
import { toast } from 'sonner';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Download,
  HandHeart,
  Heart,
  HelpCircle,
  Landmark,
  Printer,
  Repeat,
  ReceiptText,
  Share2,
  ShieldCheck,
  Sprout,
  Sparkles,
  Users,
  Utensils,
} from 'lucide-react';
import {
  DONATION_80G_DEDUCTIBLE,
  DONATION_80G_MIN,
  DONATION_CAUSES,
  DONATION_FREQUENCIES,
  DONATION_IMPACT,
  DONATION_MAX,
  DONATION_MIN,
  DONATION_PRESETS,
  INCOME_TAX_SLABS,
  PAN_PATTERN,
  TEMPLE,
  formatINR,
  formatINRCompact,
  formatNumber,
  recentSupportersForType,
  supporterCountForType,
  type Donation,
  type DonationFrequency,
  type DonationType,
} from '@shared/index';
import { submitDonation } from '@/lib/services';
import { useLocalisedField } from '@/hooks';
import { useBookingStore } from '@/store/bookingStore';
import { Badge, Button, ButtonLink, Card, CardTitle, Input, ProgressBar, Textarea } from '@/components/ui';
import { KolamDivider } from '@/components/common';
import { OfferingHeader } from '@/components/temple/OfferingHeader';
import { cn } from '@/lib/cn';
import { dateLocale } from '@/i18n';
import './DonatePage.css';

interface FormValues {
  donorName: string;
  phone: string;
  email: string;
  wants80G: boolean;
  panNumber: string;
  address: string;
  dedication: string;
  anonymous: boolean;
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
  const [frequency, setFrequency] = useState<DonationFrequency>('once');
  const [slab, setSlab] = useState(30);
  const contact = useOfferingDetails();
  const [review, setReview] = useState<FormValues | null>(null);
  const [receipt, setReceipt] = useState<Donation | null>(null);

  const form = useForm<FormValues>({
    mode: 'onTouched',
    defaultValues: {
      donorName: contact.name,
      phone: contact.phone,
      email: '',
      wants80G: false,
      panNumber: '',
      address: '',
      dedication: '',
      anonymous: false,
    },
  });

  const enteredAmount = customAmount === null ? amount : /^\d+$/.test(customAmount) ? Number(customAmount) : 0;
  const whole = Number.isSafeInteger(enteredAmount) && enteredAmount > 0;
  const effectiveAmount = whole ? enteredAmount : 0;

  /* One message per reason, so the devotee is told what to change rather than
     just that something is wrong. */
  const amountError = !whole
    ? t('offering.amountError')
    : enteredAmount < DONATION_MIN
      ? t('donate.minAmount', { amount: formatINR(DONATION_MIN) })
      : enteredAmount > DONATION_MAX
        ? t('donate.maxAmount', { amount: formatINR(DONATION_MAX) })
        : undefined;
  const amountValid = !amountError;

  const donationType: DonationType = event
    ? event.type === 'annadanam'
      ? 'annadanam'
      : 'general'
    : cause;
  const activeCause = event ?? DONATION_CAUSES.find((item) => item.id === cause);
  const causeName = activeCause ? localised(activeCause, 'name') : cause;

  const impact = DONATION_IMPACT[donationType];
  const impactUnits = impact && amountValid ? Math.floor(effectiveAmount / impact.rupeesPerUnit) : 0;

  const supporters = useMemo(() => recentSupportersForType(donationType, 5), [donationType]);
  const supporterCount = useMemo(() => supporterCountForType(donationType), [donationType]);

  /* 80G certificates are only issued above a floor. If the gift drops below
     it after the box was ticked, drop the request too rather than collecting
     a PAN that cannot be used. */
  const wants80G = form.watch('wants80G');
  const eligible80G = amountValid && effectiveAmount >= DONATION_80G_MIN;
  useEffect(() => {
    if (!eligible80G && wants80G) form.setValue('wants80G', false);
  }, [eligible80G, wants80G, form]);

  useEffect(() => {
    if (receipt) document.getElementById('donation-receipt')?.scrollIntoView({ block: 'start' });
  }, [receipt]);

  const frequencyNote =
    frequency === 'monthly' ? t('donate.perMonth') : frequency === 'annual' ? t('donate.perYear') : '';

  function receiptLines(donation: Donation): string[] {
    return [
      t('offering.demoReceipt'),
      TEMPLE.name,
      `${t('donate.receiptNo')}: ${donation.receiptNumber}`,
      `${t('offering.total')}: ${formatINR(donation.amount)}`,
      `${t('donate.name')}: ${donation.donorName}`,
      `${t('seva.selectDate')}: ${donation.date.toLocaleDateString(dateLocale)}`,
      `${t('offering.selectedCause')}: ${causeName}`,
      `${t('donate.frequencyLabel')}: ${t(`donate.freq${capitalise(donation.frequency ?? 'once')}`)}`,
      donation.dedication ? `${t('donate.dedicationLabel')}: ${donation.dedication}` : '',
      `${t('donate.method')}: ${donation.paymentMethod === 'upi' ? 'UPI' : t('darshan.card')}`,
      donation.is80G ? `${t('donate.exemptionTitle')} — ${t('donate.panLabel')}: ${donation.panNumber}` : '',
      donation.address ? `${t('donate.address')}: ${donation.address}` : '',
      t('offering.donateComplete'),
    ].filter(Boolean);
  }

  async function shareCause() {
    const raised = activeCause && 'raised' in activeCause ? formatINRCompact(activeCause.raised) : '';
    const text = t('donate.shareCauseText', { cause: causeName, temple: TEMPLE.name, raised });
    try {
      if (navigator.share) {
        await navigator.share({ title: causeName, text, url: window.location.href });
        return;
      }
      await navigator.clipboard.writeText(`${text}\n${window.location.href}`);
      toast.success(t('donate.shareCauseCopied'));
    } catch {
      // Share sheet dismissed, or the clipboard is blocked. Nothing to report.
    }
  }

  async function shareReceipt(donation: Donation) {
    const text = receiptLines(donation).join('\n');
    try {
      if (navigator.share) {
        await navigator.share({ title: TEMPLE.name, text });
        return;
      }
      await navigator.clipboard.writeText(text);
      toast.success(t('donate.shareCopied'));
    } catch {
      // The devotee dismissed the share sheet, or the clipboard is blocked —
      // the download button is still there.
    }
  }

  async function confirm(method: DemoMethod) {
    if (!review || !amountValid) return;
    const values = review;
    const result = await submitDonation({
      donorName: values.donorName.trim(),
      phone: values.phone,
      email: values.email || undefined,
      amount: effectiveAmount,
      type: donationType,
      eventId: event?.id,
      paymentMethod: method,
      frequency,
      panNumber: values.wants80G ? values.panNumber : undefined,
      address: values.wants80G ? values.address : undefined,
      dedication: values.dedication,
      anonymous: values.anonymous,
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

              <div className="grid gap-2 sm:grid-cols-2">
                <Button
                  variant="outline"
                  fullWidth
                  leftIcon={<Download className="h-4 w-4" />}
                  onClick={() => downloadOffering(receipt.receiptNumber, receiptLines(receipt))}
                >
                  {t('donate.downloadReceipt')}
                </Button>
                <Button
                  variant="outline"
                  fullWidth
                  leftIcon={<Printer className="h-4 w-4" />}
                  onClick={() => window.print()}
                >
                  {t('donate.printReceipt')}
                </Button>
                <Button
                  variant="outline"
                  fullWidth
                  leftIcon={<Share2 className="h-4 w-4" />}
                  onClick={() => void shareReceipt(receipt)}
                >
                  {t('donate.shareReceipt')}
                </Button>
                <Button
                  fullWidth
                  onClick={() => {
                    setReceipt(null);
                    form.reset();
                    setCustomAmount(null);
                    setAmount(1001);
                    setFrequency('once');
                  }}
                >
                  {t('donate.donateAgain')}
                </Button>
              </div>

              <ButtonLink to="/account/give" variant="ghost" fullWidth>
                {t('donate.viewGiving')}
              </ButtonLink>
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
                  const remaining = Math.max(0, item.goal - item.raised);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCause(item.id as DonationType)}
                      aria-pressed={active}
                      className={cn('card donate-cause', active && 'border-temple-deep')}
                    >
                      <span className="donate-cause-art">
                        <img
                          src={item.image}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          style={{ objectPosition: item.imagePos }}
                        />
                        <span className="donate-cause-icon">
                          <Icon size={16} aria-hidden />
                        </span>
                        {active && (
                          <span className="donate-cause-check">
                            <Check size={14} aria-hidden />
                          </span>
                        )}
                      </span>
                      <h3 className="font-display text-base font-semibold text-temple-deep [text-wrap:wrap]">
                        {localised(item, 'name')}
                      </h3>
                      <p className="flex-1 text-sm leading-relaxed text-ink-soft">
                        {localised(item, 'description')}
                      </p>
                      {item.goal > 0 ? (
                        <>
                          <ProgressBar value={item.raised} max={item.goal} label={localised(item, 'name')} />
                          <p className="donate-cause-stats">
                            <span>
                              <strong><CountUp to={item.raised} /></strong> {t('donate.raised')}
                            </span>
                            <span>
                              <strong>{pct}%</strong> {t('donate.funded')}
                            </span>
                            <span>
                              <strong>{formatINRCompact(remaining)}</strong> {t('donate.stillNeeded')}
                            </span>
                          </p>
                        </>
                      ) : (
                        <p className="donate-cause-stats">
                          <span>
                            <strong><CountUp to={item.raised} /></strong> {t('donate.raised')}
                          </span>
                        </p>
                      )}
                      <p className="donate-cause-stats">
                        <span className="inline-flex items-center gap-1.5">
                          <Users size={13} aria-hidden />
                          <strong>{formatNumber(supporterCountForType(item.id as DonationType))}</strong>{' '}
                          {t('donate.supporters')}
                        </span>
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          <section className="offer-amount card space-y-5 p-4 sm:p-6">
            <div className="donate-amount-hero">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <HandHeart size={18} aria-hidden />
                {causeName}
              </div>
              <strong aria-live="polite" className="num donate-amount-value">
                {formatINR(effectiveAmount)}
              </strong>
              <p className="mt-1.5 text-sm text-white/80">
                {frequencyNote ||
                  (event
                    ? event.date.toLocaleDateString(dateLocale, { dateStyle: 'full' })
                    : t('donate.freqOnce'))}
              </p>
            </div>

            <fieldset>
              <legend className="mb-2 text-sm font-semibold text-temple-deep">{t('donate.frequency')}</legend>
              <div className="grid grid-cols-3 gap-2">
                {DONATION_FREQUENCIES.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={frequency === option.id}
                    onClick={() => setFrequency(option.id)}
                    className="offer-choice flex items-center justify-center gap-1.5 px-2"
                  >
                    {option.id !== 'once' && <Repeat size={14} aria-hidden />}
                    {t(option.labelKey)}
                  </button>
                ))}
              </div>
            </fieldset>

            <div>
              <h2 className="mb-2 text-lg font-semibold text-temple-deep">{t('donate.chooseAmount')}</h2>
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
                      {active && <Check size={15} aria-hidden />}
                      {formatINR(preset)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="donate-custom">
              <Input
                label={t('donate.customAmount')}
                inputMode="numeric"
                placeholder="0"
                error={amountError}
                value={customAmount ?? ''}
                onChange={(e) => setCustomAmount(e.target.value.replace(/[^\d]/g, ''))}
              />
              <span className="donate-custom-prefix" aria-hidden>
                ₹
              </span>
            </div>

            {impact && impactUnits > 0 && (
              <div className="donate-impact">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-temple-gold-100 text-temple-gold-700">
                  <Sparkles size={17} aria-hidden />
                </span>
                <p className="min-w-0">
                  <span className="block text-xs font-semibold uppercase tracking-wide text-temple-gold-700">
                    {t('donate.impactTitle')}
                  </span>
                  <span className="donate-impact-value">
                    {formatNumber(impactUnits)} {localised(impact, 'unit')}
                  </span>
                </p>
              </div>
            )}
          </section>

          <section className="card space-y-1 p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2">
                <Heart size={17} aria-hidden className="text-temple-crimson" />
                {t('donate.supportersTitle')}
              </CardTitle>
              <div className="flex items-center gap-2">
                <Badge tone="neutral" icon={<Users size={12} aria-hidden />}>
                  {formatNumber(supporterCount)} {t('donate.supporters')}
                </Badge>
                <Button
                  size="sm"
                  variant="outline"
                  leftIcon={<Share2 size={14} aria-hidden />}
                  onClick={() => void shareCause()}
                >
                  {t('donate.shareCause')}
                </Button>
              </div>
            </div>
            <p className="pb-2 text-sm text-ink-soft">{t('donate.supportersBody')}</p>
            {supporters.length === 0 ? (
              <p className="py-3 text-sm text-slate">{t('donate.supportersEmpty')}</p>
            ) : (
              <ul>
                {supporters.map((supporter) => (
                  <li key={supporter.id} className="donate-supporter">
                    <span className="donate-supporter-initial" aria-hidden>
                      {supporter.name.charAt(0)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-ink">
                        {supporter.name}
                        {supporter.city ? ` · ${supporter.city}` : ''}
                      </span>
                      <span className="block text-xs text-slate">
                        {supporter.date.toLocaleDateString(dateLocale, { day: 'numeric', month: 'short' })}
                      </span>
                    </span>
                    <strong className="num shrink-0 text-sm text-temple-deep">
                      {formatINR(supporter.amount)}
                    </strong>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card p-4 sm:p-6">
            <CardTitle className="mb-3 flex items-center gap-2">
              <HelpCircle size={17} aria-hidden className="text-temple-gold-700" />
              {t('donate.faqTitle')}
            </CardTitle>
            <div className="donate-faq">
              {([1, 2, 3, 4] as const).map((n) => (
                <details key={n}>
                  <summary>
                    {t(`donate.faqQ${n}`)}
                    <ChevronDown size={16} aria-hidden />
                  </summary>
                  <p>{t(`donate.faqA${n}`)}</p>
                </details>
              ))}
            </div>
          </section>
        </div>

        {/* Donor form */}
        <aside className="offer-panel">
          <div className="space-y-4">
            <header className="offer-head">
              <h2>
                <HandHeart size={16} aria-hidden />
                {t('donate.donorDetails')}
              </h2>
              <div>
                <strong>{causeName}</strong>
                <strong>
                  {formatINR(effectiveAmount)}
                  {frequencyNote && <span className="text-xs font-normal"> {frequencyNote}</span>}
                </strong>
              </div>
            </header>
            <form
              onSubmit={form.handleSubmit((values) => {
                if (amountValid) setReview(values);
              })}
              className="space-y-4"
              noValidate
            >
              <Input
                label={t('donate.name')}
                required
                error={form.formState.errors.donorName?.message}
                {...form.register('donorName', { validate: (v) => !!v.trim() || t('common.required') })}
              />
              <Input
                label={t('donate.phone')}
                type="tel"
                autoComplete="tel"
                placeholder={t('darshan.phonePlaceholder')}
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

              <details className="offer-optional" open={wants80G}>
                <summary>{t('donate.moreOptions')}</summary>
                <div className="space-y-4">
                  <CheckField
                    label={t('donate.want80G')}
                    hint={
                      eligible80G
                        ? undefined
                        : t('donate.min80GHint', { amount: formatINR(DONATION_80G_MIN) })
                    }
                    disabled={!eligible80G}
                    icon={<ShieldCheck size={15} aria-hidden />}
                    {...form.register('wants80G')}
                  />
                  {wants80G && (
                    <>
                      <TaxBenefit amount={effectiveAmount} slab={slab} onSlab={setSlab} />
                      <Input
                        label={t('donate.pan')}
                        required
                        placeholder={t('donate.panPlaceholder')}
                        autoCapitalize="characters"
                        maxLength={10}
                        className="[&_input]:uppercase"
                        error={form.formState.errors.panNumber?.message}
                        {...form.register('panNumber', {
                          setValueAs: (v: string) => v.trim().toUpperCase(),
                          validate: (v) =>
                            !form.getValues('wants80G') ||
                            PAN_PATTERN.test(v.trim().toUpperCase()) ||
                            t('donate.panInvalid'),
                        })}
                      />
                      <Textarea
                        label={t('donate.address')}
                        required
                        rows={3}
                        error={form.formState.errors.address?.message}
                        {...form.register('address', {
                          validate: (v) =>
                            !form.getValues('wants80G') || !!v.trim() || t('donate.addressRequired'),
                        })}
                      />
                    </>
                  )}

                  <Input
                    label={t('donate.dedication')}
                    hint={t('donate.dedicationHint')}
                    {...form.register('dedication')}
                  />
                  <CheckField label={t('donate.anonymous')} {...form.register('anonymous')} />
                </div>
              </details>

              <Button
                type="submit"
                fullWidth
                disabled={!amountValid}
                rightIcon={<ArrowRight size={16} aria-hidden />}
                className="h-auto min-h-11 whitespace-normal py-2"
              >
                {t('offering.reviewGift')} · {formatINR(effectiveAmount)}
                {frequencyNote && ` ${frequencyNote}`}
              </Button>
            </form>
          </div>
          {review && (
            <OfferingReview
              title={t('offering.reviewGift')}
              name={review.donorName.trim()}
              phone={review.phone}
              amount={effectiveAmount}
              onEdit={() => setReview(null)}
              onConfirm={confirm}
              details={[
                [t('offering.selectedCause'), causeName],
                [t('donate.frequencyLabel'), t(`donate.freq${capitalise(frequency)}`)],
                [t('donate.dedicationLabel'), review.dedication.trim()],
                [t('donate.email'), review.email],
                [t('donate.panLabel'), review.wants80G ? review.panNumber : ''],
                [t('donate.anonymousTag'), review.anonymous ? '✓' : ''],
              ]}
            />
          )}
        </aside>
      </div>
    </>
  );
}

function capitalise(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/* ---------------------------------------------------------------- CountUp */

/**
 * Counts a rupee figure up once, the first time it scrolls into view.
 *
 * A campaign total that lands already finished reads as a static label; one
 * that climbs reads as money still coming in, which is what it is. Honoured
 * only when the devotee has not asked for reduced motion.
 */
function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const still = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (still || !inView) {
      node.textContent = formatINRCompact(to);
      return;
    }
    const controls = animate(0, to, {
      duration: 1.1,
      ease: 'easeOut',
      onUpdate: (value) => {
        node.textContent = formatINRCompact(Math.round(value));
      },
    });
    return () => controls.stop();
  }, [inView, still, to]);

  return <span ref={ref}>{formatINRCompact(to)}</span>;
}

/* ------------------------------------------------------------- TaxBenefit */

/**
 * What the 80G certificate is actually worth to this donor.
 *
 * Half the gift is deductible, and the saving depends on the slab, so the
 * slab is asked for rather than assumed. Deliberately framed as an estimate:
 * the temple is not in a position to give tax advice.
 */
function TaxBenefit({ amount, slab, onSlab }: { amount: number; slab: number; onSlab: (slab: number) => void }) {
  const { t } = useTranslation();
  const deductible = Math.round(amount * DONATION_80G_DEDUCTIBLE);
  const saved = Math.round((deductible * slab) / 100);

  return (
    <div className="donate-tax">
      <p className="donate-tax-head">
        <Sprout size={15} aria-hidden />
        {t('donate.taxTitle')}
      </p>
      <fieldset className="mt-2.5">
        <legend className="mb-1.5 text-xs font-semibold text-ink-soft">{t('donate.taxSlab')}</legend>
        <div className="grid grid-cols-3 gap-1.5">
          {INCOME_TAX_SLABS.map((rate) => (
            <button
              key={rate}
              type="button"
              aria-pressed={slab === rate}
              onClick={() => onSlab(rate)}
              className="offer-choice num"
            >
              {rate}%
            </button>
          ))}
        </div>
      </fieldset>
      <dl className="donate-tax-rows">
        <div>
          <dt>{t('donate.taxDeductible')}</dt>
          <dd className="num">{formatINR(deductible)}</dd>
        </div>
        <div>
          <dt>{t('donate.taxSaved')}</dt>
          <dd className="num donate-tax-saved">{formatINR(saved)}</dd>
        </div>
      </dl>
      <p className="donate-tax-note">{t('donate.taxNote')}</p>
    </div>
  );
}

/* ------------------------------------------------------------- CheckField */

/* forwardRef is load-bearing: these boxes are spread with the result of
   `form.register(...)`, and react-hook-form tracks the field through the ref
   it passes. Without it the checkbox looks fine but never reports a value. */
const CheckField = forwardRef<
  HTMLInputElement,
  {
    label: string;
    hint?: string;
    icon?: ReactNode;
    disabled?: boolean;
  } & InputHTMLAttributes<HTMLInputElement>
>(function CheckField({ label, hint, icon, disabled, ...rest }, ref) {
  const id = useId();
  return (
    <div>
      <label
        htmlFor={id}
        className={cn(
          'flex cursor-pointer items-start gap-2.5 text-sm font-medium text-charcoal',
          disabled && 'cursor-not-allowed opacity-60',
        )}
      >
        <input
          id={id}
          ref={ref}
          type="checkbox"
          disabled={disabled}
          className="mt-0.5 h-4 w-4 shrink-0 accent-temple-deep"
          {...rest}
        />
        <span className="inline-flex items-center gap-1.5">
          {icon}
          {label}
        </span>
      </label>
      {hint && <p className="mt-1 ps-6 text-xs text-slate">{hint}</p>}
    </div>
  );
});

/* ---------------------------------------------------------------- Receipt */

function Receipt({ donation, causeName }: { donation: Donation; causeName: string }) {
  const { t } = useTranslation();
  return (
    <div className="donate-receipt">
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
        <Line
          label={t('donate.frequencyLabel')}
          value={t(`donate.freq${capitalise(donation.frequency ?? 'once')}`)}
        />
        {donation.dedication && <Line label={t('donate.dedicationLabel')} value={donation.dedication} />}
        <Line label={t('donate.method')} value={donation.paymentMethod === 'upi' ? 'UPI' : t('darshan.card')} mono />
      </dl>

      <div className="mt-4 flex items-baseline justify-between border-t border-maroon/10 pt-3">
        <span className="text-sm text-slate">{t('offering.total')}</span>
        <span className="font-display text-2xl text-maroon">{formatINR(donation.amount)}</span>
      </div>

      {donation.frequency && donation.frequency !== 'once' && (
        <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-ink-soft">
          <Repeat size={14} className="mt-0.5 shrink-0" aria-hidden />
          {t('donate.recurringNote')}
        </p>
      )}

      {donation.is80G && (
        <div className="donate-receipt-80g mt-4">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-temple-green-700">
            <ReceiptText size={14} aria-hidden />
            {t('donate.exemptionTitle')}
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">{t('donate.exemptionBody')}</p>
          <dl className="mt-2 space-y-1.5 text-sm">
            <Line label={t('donate.panLabel')} value={donation.panNumber ?? ''} mono />
            {donation.address && <Line label={t('donate.address')} value={donation.address} />}
          </dl>
        </div>
      )}

      {donation.anonymous && (
        <p className="mt-3 text-center text-xs text-slate">{t('donate.anonymousTag')}</p>
      )}
    </div>
  );
}

function Line({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="shrink-0 text-slate">{label}</dt>
      <dd className={cn('num min-w-0 break-words text-right font-medium text-charcoal', mono && 'code')}>
        {value}
      </dd>
    </div>
  );
}
