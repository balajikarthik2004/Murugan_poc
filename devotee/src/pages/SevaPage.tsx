import { OfferingReview, downloadOffering, useOfferingDetails, type DemoMethod } from '@/components/temple/OfferingReview';
import { EventOffering } from '@/components/temple/EventOffering';
import type { TempleEvent } from '@shared/index';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { sevaImageFor } from '@/components/temple/sevaImages';
import { ArrowRight, Check, Clock, Download, CalendarDays } from 'lucide-react';
import {
  NAKSHATRAMS, TEMPLE, to12Hour,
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
}

const TIME_SLOTS = ['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '17:00', '18:00', '19:00'];

export default function SevaPage() {
  return <EventOffering page={SevaForm} />;
}

export function SevaForm({ event, embedded = false }: { event?: TempleEvent; embedded?: boolean }) {
  const { t } = useTranslation();
  const localised = useLocalisedField();
  const setSeva = useBookingStore((s) => s.setSeva);

  const contact = useOfferingDetails();
  const [selected, setSelected] = useState<SevaDefinition | null>(POOJA_BOOKING_OPTIONS[0] ?? null);
  const [date, setDate] = useState(() => event?.date ?? new Date());
  const [review, setReview] = useState<FormValues | null>(null);
  const [chosenTime, setChosenTime] = useState('');
  const [, refresh] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => refresh(n => n + 1), 60000);
    return () => window.clearInterval(timer);
  }, []);
  function available(slot: string) {
    const start = new Date(date);
    const [hours, minutes] = slot.split(':').map(Number);
    start.setHours(hours, minutes, 0, 0);
    if (selected?.id === 'deeparadhanai' && hours < 17) return false;
    return start > new Date() && (!event || start >= event.date) && (!event?.endDate || start <= event.endDate);
  }
  const times = TIME_SLOTS.filter(available);
  const timeSlot = chosenTime || times[0] || '';
  const validTime = times.includes(timeSlot);
  const [booked, setBooked] = useState<SevaBooking | null>(null);
  const bookingHeading = useRef<HTMLHeadingElement>(null);

  const form = useForm<FormValues>({
    mode: 'onTouched',
    defaultValues: { name: contact.name, phone: contact.phone, gothram: '', nakshatram: '' },
  });

  const dates = Array.from({ length: 10 }, (_, i) => addDays(new Date(), i));

  function selectSeva(seva: SevaDefinition) {
    if (seva.id === 'deeparadhanai' && chosenTime < '17:00') setChosenTime('');
    setSelected(seva);
    if (window.matchMedia('(max-width: 1023px)').matches || (bookingHeading.current?.getBoundingClientRect().bottom ?? 0) < 70) {
      requestAnimationFrame(() => {
        bookingHeading.current?.scrollIntoView({ block: 'start' });
        bookingHeading.current?.focus({ preventScroll: true });
      });
    }
  }

  async function confirm(method: DemoMethod) {
    if (!selected || !review || !available(timeSlot)) {
      setReview(null);
      setChosenTime('');
      toast.error(t('offering.noTime'));
      return;
    }
    const values = review;
    const result = await bookSeva({
      eventId: event?.id,
      seva: selected,
      name: values.name.trim(),
      phone: values.phone,
      gothram: values.gothram || undefined,
      nakshatram: values.nakshatram || undefined,
      date,
      timeSlot,
      paymentMethod: method,
    });
    setSeva(result);
    setBooked(result);
    toast.success(t('offering.sevaSaved'));
    setReview(null);
  }

  useEffect(() => {
    if (booked) document.getElementById('seva-receipt')?.scrollIntoView({ block: 'start' });
  }, [booked]);

  if (booked) {
    return (
      <>
        {!embedded && <OfferingHeader kind="seva" event={event} />}
        <div id="seva-receipt" className="container-page max-w-xl scroll-mt-24 py-10">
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
                {event && <Field label={t('events.event')} value={localised(event, 'name')} />}
                <Field label={t('offering.sevaOffering')} value={selected ? localised(selected, 'name') : booked.sevaType} />
                <Field label={t('seva.receipt')} value={booked.receiptNumber} mono />
                <Field
                  label={t('seva.selectDate')}
                  value={booked.date.toLocaleDateString(dateLocale, {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                />
                <Field label={t('seva.selectTime')} value={to12Hour(booked.timeSlot)} />
                <Field label={t('darshan.name')} value={booked.devotee.name} />
                <Field label={t('offering.total')} value={formatINR(booked.amount)} />
                {booked.priestAssigned && <Field
                  label={t('seva.priest')}
                  value={booked.priestAssigned}
                />}
                <Field label={t('donate.method')} value={booked.paymentMethod === 'upi' ? 'UPI' : t('darshan.card')} />
              </dl>
              <Button fullWidth leftIcon={<Download size={16}/>} onClick={() => downloadOffering(booked.receiptNumber, [
                TEMPLE.name, t('offering.sevaSaved'), booked.receiptNumber,
                ...(event ? [localised(event, 'name')] : []),
                selected ? localised(selected, 'name') : booked.sevaType,
                booked.date.toLocaleDateString(dateLocale), to12Hour(booked.timeSlot), booked.devotee.name,
                formatINR(booked.amount), booked.paymentMethod === 'upi' ? 'UPI' : t('darshan.card'),
                t('offering.sevaComplete'),
              ])}>{t('donate.downloadReceipt')}</Button>
              <Button variant="outline"
                fullWidth
                onClick={() => {
                  setBooked(null);
                  setChosenTime('');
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
      {!embedded && <OfferingHeader kind="seva" event={event} />}

      <div className="container-page offering-layout grid items-start gap-5 py-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        {/* Seva grid */}
        <section id="seva-options" aria-labelledby="seva-options-title" className="seva-options min-w-0 scroll-mt-32 space-y-4">
          <h2 id="seva-options-title" className="text-2xl font-semibold text-temple-deep">{t('offering.sevaOptionsTitle')}</h2>
          <div id="seva-cards" className="seva-list">
            {POOJA_BOOKING_OPTIONS.map((seva) => {
              const active = selected?.id === seva.id;
              return (
                <button
                  key={seva.id}
                  type="button"
                  onClick={() => selectSeva(seva)}
                  aria-pressed={active}
                  className="seva-option"
                >
                  <img src={sevaImageFor(seva.id)} alt="" loading="lazy" decoding="async" />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <strong className="text-base leading-snug text-temple-deep">{localised(seva, 'name')}</strong>
                      <span className="offer-tick">{active && <Check size={14}/>}</span>
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-ink-soft">{localised(seva, 'description')}</span>
                    <span className="mt-2 flex flex-wrap items-center gap-3">
                      <strong className="num text-base text-temple-deep">{formatINR(seva.amount)}</strong>
                      <span className="inline-flex items-center gap-1 text-xs text-ink-soft">
                        <Clock size={13}/>{seva.durationMin} {t('common.minutes')}
                      </span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Booking form */}
        <aside className="offer-panel">
          <div className="space-y-4">
            <header className="offer-head">
              <h2 ref={bookingHeading} tabIndex={-1} className="scroll-mt-32 focus-visible:ring-0 focus-visible:ring-offset-0"><CalendarDays size={16}/>{t('offering.bookingDetails')}</h2>
              {selected && <div><strong>{localised(selected, 'name')}</strong><strong>{formatINR(selected.amount)}</strong></div>}
              <a href="#seva-options" className="mt-2 block text-xs underline underline-offset-2 lg:hidden">{t('offering.changeSeva')}</a>
            </header>

            {!selected && (
              <p className="rounded-lg bg-ivory p-4 text-sm leading-relaxed text-ink-soft">{t('offering.sevaBookingPrompt')}</p>
            )}

            {selected && (
              <form onSubmit={form.handleSubmit(values => { setChosenTime(timeSlot); setReview(values); })} className="space-y-4" noValidate>
                <div>
                  <p className="mb-2 text-sm font-semibold text-charcoal">{t('seva.selectDate')}</p>
                  {event ? (
                    <p className="rounded-xl bg-ivory p-3 text-sm font-semibold text-temple-deep">
                      {localised(event, 'name')} · {date.toLocaleDateString(dateLocale, { dateStyle: 'long' })}
                    </p>
                  ) : <div className="grid grid-cols-5 gap-1.5">
                    {dates.map((d) => {
                      const active = d.toDateString() === date.toDateString();
                      return (
                        <button
                          key={d.toISOString()}
                          type="button"
                          onClick={() => { setDate(d); setChosenTime(''); }}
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
                          <span className="text-xs font-semibold text-temple-deep">{d.toLocaleDateString(dateLocale, { day: 'numeric', month: 'short' })}</span>
                        </button>
                      );
                    })}
                  </div>}
                </div>

                <fieldset>
                  <legend className="mb-2 text-sm font-semibold">{t('seva.selectTime')}</legend>
                  <div className="grid grid-cols-3 gap-2">
                    {times.map(slot => <button key={slot} type="button" className="offer-choice"
                      aria-pressed={timeSlot === slot} onClick={() => setChosenTime(slot)}>{to12Hour(slot)}</button>)}
                  </div>
                  {!validTime && <p role="alert" className="text-sm text-temple-crimson">{t('offering.noTime')}</p>}
                </fieldset>

                <Input
                  label={t('darshan.name')}
                  required
                  error={form.formState.errors.name?.message}
                  {...form.register('name', { validate: v => !!v.trim() || t('common.required') })}
                />

                <Input
                  label={t('darshan.phone')}
                  inputMode="tel" type="tel" autoComplete="tel" placeholder={t('darshan.phonePlaceholder')}
                  required
                  error={form.formState.errors.phone?.message}
                  {...form.register('phone', contact.phoneRules)}
                />

                <details className="offer-optional">
                  <summary>{t('seva.gothram')} · {t('seva.nakshatram')} ({t('common.optional')})</summary>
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
                </details>
                <Button type="submit" fullWidth disabled={!validTime} rightIcon={<ArrowRight size={16}/>}>
                  {t('darshan.review')} · {formatINR(selected.amount)}
                </Button>
              </form>
            )}
          </div>
          {review && selected && <OfferingReview title={t('darshan.review')} amount={selected.amount}
            name={review.name.trim()} phone={review.phone} onEdit={() => setReview(null)} onConfirm={confirm}
            details={[
              ...(event ? [[t('events.event'), localised(event, 'name')] as [string, string]] : []),
              [t('offering.sevaOffering'), localised(selected, 'name')],
              [t('darshan.visitDate'), date.toLocaleDateString(dateLocale, { dateStyle: 'long' })],
              [t('darshan.slotTime'), to12Hour(timeSlot)],
              [t('seva.gothram'), review.gothram], [t('seva.nakshatram'), review.nakshatram],
            ]} />}
        </aside>
      </div>
    </>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="min-w-0 break-words rounded-lg bg-ivory p-3">
      <dt className="text-xs text-slate">{label}</dt>
      <dd className={cn('num text-sm font-semibold text-maroon', mono && 'code')}>{value}</dd>
    </div>
  );
}
