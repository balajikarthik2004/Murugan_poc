import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { sevaImageFor } from '@/components/temple/sevaImages';
import { Check, Clock } from 'lucide-react';
import {
  NAKSHATRAMS,
  POOJA_BOOKING_OPTIONS,
  addDays,
  formatINR,
  type SevaBooking,
  type SevaDefinition,
} from '@shared/index';
import { bookSeva } from '@/lib/services';
import { useLocalisedField } from '@/hooks';
import { useBookingStore } from '@/store/bookingStore';
import { Button, Card, CardTitle, Input, Select } from '@/components/ui';
import { OfferingHeader } from '@/components/temple/OfferingHeader';
import { cn } from '@/lib/cn';
import { dateLocale } from '@/i18n';
import './SevaPage.css';

interface FormValues {
  name: string;
  phone: string;
  gothram: string;
  nakshatram: string;
  timeSlot: string;
}

const TIME_SLOTS = ['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '17:00', '18:00', '19:00'];

export default function SevaPage() {
  const { t } = useTranslation();
  const localised = useLocalisedField();
  const setSeva = useBookingStore((s) => s.setSeva);

  const [selected, setSelected] = useState<SevaDefinition | null>(null);
  const [date, setDate] = useState(() => new Date());
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState<SevaBooking | null>(null);
  const bookingHeading = useRef<HTMLHeadingElement>(null);

  const form = useForm<FormValues>({
    defaultValues: { name: '', phone: '', gothram: '', nakshatram: '', timeSlot: '06:00' },
  });

  const dates = Array.from({ length: 10 }, (_, i) => addDays(new Date(), i));

  function selectSeva(seva: SevaDefinition) {
    setSelected(seva);
    if (window.matchMedia('(max-width: 1023px)').matches) {
      requestAnimationFrame(() => {
        bookingHeading.current?.scrollIntoView({ block: 'start' });
        bookingHeading.current?.focus({ preventScroll: true });
      });
    }
  }

  async function onSubmit(values: FormValues) {
    if (!selected) return;
    setSubmitting(true);
    try {
      const result = await bookSeva({
        seva: selected,
        name: values.name,
        phone: values.phone,
        gothram: values.gothram || undefined,
        nakshatram: values.nakshatram || undefined,
        date,
        timeSlot: values.timeSlot,
      });
      setSeva(result);
      setBooked(result);
      toast.success(t('offering.sevaSaved'));
    } catch {
      toast.error(t('offering.failed'));
    } finally {
      setSubmitting(false);
    }
  }

  if (booked) {
    return (
      <>
        <OfferingHeader kind="seva" />
        <div className="container-page max-w-xl py-10">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="space-y-5 text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-temple-green/15 text-temple-green">
                <Check className="h-7 w-7" aria-hidden />
              </div>
              <div>
                <CardTitle className="text-xl">{t('offering.sevaSaved')}</CardTitle>
                <p className="mt-1 text-sm text-ink-soft">{t('offering.sevaComplete')}</p>
              </div>
              <dl className="grid grid-cols-2 gap-3 text-left">
                <Field label={t('offering.sevaOffering')} value={selected ? localised(selected, 'name') : booked.sevaType} />
                <Field label={t('seva.receipt')} value={booked.receiptNumber} mono />
                <Field
                  label={t('seva.selectDate')}
                  value={booked.date.toLocaleDateString(dateLocale, {
                    day: 'numeric',
                    month: 'long',
                  })}
                />
                <Field label={t('seva.selectTime')} value={booked.timeSlot} />
                <Field label={t('darshan.name')} value={booked.devotee.name} />
                <Field label={t('offering.total')} value={formatINR(booked.amount)} />
                {booked.priestAssigned && <Field
                  label={t('seva.priest')}
                  value={booked.priestAssigned}
                />}
              </dl>
              <Button
                fullWidth
                onClick={() => {
                  setBooked(null);
                  setSelected(null);
                  form.reset();
                }}
              >
                {t('common.bookNow')}
              </Button>
            </Card>
          </motion.div>
        </div>
      </>
    );
  }

  return (
    <>
      <OfferingHeader kind="seva" />

      <div className="mx-auto grid w-full max-w-[96rem] items-start gap-4 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-5 lg:px-7">
        {/* Seva grid */}
        <section id="seva-options" aria-labelledby="seva-options-title" className="seva-options min-w-0 scroll-mt-32 space-y-4">
          <h2 id="seva-options-title" className="text-2xl font-semibold text-temple-deep">{t('offering.sevaOptionsTitle')}</h2>
          <div id="seva-cards" className="seva-cards grid gap-3">
            {POOJA_BOOKING_OPTIONS.map((seva) => {
              const active = selected?.id === seva.id;
              return (
                <button
                  key={seva.id}
                  type="button"
                  onClick={() => selectSeva(seva)}
                  aria-pressed={active}
                  className={cn(
                    'card flex min-w-0 flex-col overflow-hidden text-start [overflow-wrap:anywhere] hover:border-temple-gold-600/60 hover:shadow-lift',
                    active && 'border-temple-gold-600 bg-temple-gold-100/50 ring-1 ring-temple-gold-600',
                  )}
                >
                  <span className="relative block aspect-[8/5] w-full overflow-hidden bg-ivory-lo">
                    <img
                      src={sevaImageFor(seva.id)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                    {active && (
                      <span className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-temple-deep text-white shadow-card">
                        <Check className="h-4 w-4" aria-hidden />
                      </span>
                    )}
                  </span>
                  <span className="flex w-full flex-1 flex-col gap-2.5 px-4 pb-4 pt-3.5">
                    <span className="font-display text-lg font-semibold leading-snug text-temple-deep">{localised(seva, 'name')}</span>
                    <span className="flex-1 text-sm leading-relaxed text-ink-soft">{localised(seva, 'description')}</span>
                    <span className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-line pt-3">
                      <span className="num text-base font-bold text-temple-deep">{formatINR(seva.amount)}</span>
                      {seva.durationMin > 0 && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
                          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden />
                          {seva.durationMin} {t('common.minutes')}
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Booking form */}
        <aside className="min-w-0">
          <Card className="space-y-4 lg:sticky lg:top-24">
            <h2 ref={bookingHeading} tabIndex={-1} className="scroll-mt-32 text-lg font-semibold">{t('offering.bookingDetails')}</h2>
            {selected && <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-ivory p-3 text-sm">
              <span className="font-semibold text-temple-deep">{localised(selected, 'name')}</span>
              <a href="#seva-options" className="text-temple-deep underline underline-offset-2 lg:hidden">{t('offering.changeSeva')}</a>
            </div>}

            {!selected && (
              <p className="rounded-lg bg-ivory p-4 text-sm leading-relaxed text-ink-soft">{t('offering.sevaBookingPrompt')}</p>
            )}

            {selected && (
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <div>
                  <p className="mb-2 text-sm font-semibold text-charcoal">{t('seva.selectDate')}</p>
                  <div className="grid grid-cols-5 gap-1.5">
                    {dates.map((d) => {
                      const active = d.toDateString() === date.toDateString();
                      return (
                        <button
                          key={d.toISOString()}
                          type="button"
                          onClick={() => setDate(d)}
                          aria-pressed={active}
                          aria-label={d.toLocaleDateString(dateLocale, { dateStyle: 'full' })}
                          className={cn(
                            'flex min-h-11 min-w-0 flex-col items-center justify-center rounded-lg border px-0.5 py-1 transition-colors',
                            active
                              ? 'border-temple-gold-600 bg-temple-gold-100'
                              : 'border-maroon/10 hover:border-temple-gold/50',
                          )}
                        >
                          <span className="max-w-full text-center text-[0.65rem] leading-normal text-ink-soft [overflow-wrap:anywhere]">
                            {d.toLocaleDateString(dateLocale, { weekday: 'short' })}
                          </span>
                          <span className="font-display text-base text-maroon">{d.getDate()}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <Select label={t('seva.selectTime')} {...form.register('timeSlot')}>
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </Select>

                <Input
                  label={t('darshan.name')}
                  required
                  error={form.formState.errors.name?.message}
                  {...form.register('name', { required: t('common.required') })}
                />

                <Input
                  label={t('darshan.phone')}
                  inputMode="numeric"
                  required
                  error={form.formState.errors.phone?.message}
                  {...form.register('phone', {
                    required: t('common.required'),
                    pattern: { value: /^[6-9]\d{9}$/, message: t('darshan.phonePlaceholder') },
                  })}
                />

                <Input
                  label={t('seva.gothram')}
                  hint={t('common.optional')}
                  {...form.register('gothram')}
                />

                <Select label={t('seva.nakshatram')} {...form.register('nakshatram')}>
                  <option value="">{t('seva.selectNakshatram')}</option>
                  {NAKSHATRAMS.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </Select>

                <div className="flex items-baseline justify-between rounded-lg bg-ivory p-3">
                  <span className="text-sm text-ink-soft">{t('offering.total')}</span>
                  <span className="font-display text-xl text-maroon">
                    {formatINR(selected.amount)}
                  </span>
                </div>

                <Button type="submit" fullWidth loading={submitting} className="h-auto min-h-11 whitespace-normal py-2">
                  {t('offering.bookDemo')}
                </Button>
              </form>
            )}
          </Card>
        </aside>
      </div>
    </>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="rounded-lg bg-ivory p-3">
      <dt className="text-xs text-slate">{label}</dt>
      <dd className={cn('num text-sm font-semibold text-maroon', mono && 'code')}>{value}</dd>
    </div>
  );
}
