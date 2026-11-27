import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Check, Clock, Users } from 'lucide-react';
import {
  NAKSHATRAMS,
  SEVAS,
  addDays,
  formatINR,
  type SevaBooking,
  type SevaDefinition,
} from '@shared/index';
import { bookSeva } from '@/lib/services';
import { useLocalisedField } from '@/hooks';
import { useBookingStore } from '@/store/bookingStore';
import { Badge, Button, Card, CardTitle, Input, Select } from '@/components/ui';
import { LotusIcon, PageHeader, PrototypeNote } from '@/components/common';
import { cn } from '@/lib/cn';
import { dateLocale } from '@/i18n';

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

  const form = useForm<FormValues>({
    defaultValues: { name: '', phone: '', gothram: '', nakshatram: '', timeSlot: '06:00' },
  });

  const dates = Array.from({ length: 10 }, (_, i) => addDays(new Date(), i));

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
      toast.success(t('seva.booked'));
    } finally {
      setSubmitting(false);
    }
  }

  if (booked) {
    return (
      <>
        <PageHeader title={t('seva.title')} subtitle={t('seva.subtitle')} />
        <div className="container-page max-w-xl py-10">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="space-y-5 text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-temple-green/15 text-temple-green">
                <Check className="h-7 w-7" aria-hidden />
              </div>
              <div>
                <CardTitle className="text-xl">{t('seva.booked')}</CardTitle>
                <p className="mt-1 text-sm text-slate">{t('seva.bookedBody')}</p>
              </div>
              <dl className="grid grid-cols-2 gap-3 text-left">
                <Field label={t('seva.selectSeva')} value={booked.sevaType} />
                <Field label={t('seva.receipt')} value={booked.receiptNumber} mono />
                <Field
                  label={t('seva.selectDate')}
                  value={booked.date.toLocaleDateString(dateLocale, {
                    day: 'numeric',
                    month: 'long',
                  })}
                />
                <Field label={t('seva.selectTime')} value={booked.timeSlot} mono />
                <Field label={t('darshan.name')} value={booked.devotee.name} />
                <Field label="Amount" value={formatINR(booked.amount)} mono />
                <Field
                  label={t('seva.priest')}
                  value={booked.priestAssigned ?? t('seva.priestLater')}
                />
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
              <PrototypeNote />
            </Card>
          </motion.div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title={t('seva.title')} subtitle={t('seva.subtitle')} />

      <div className="container-page grid gap-8 py-8 lg:grid-cols-[1fr_22rem]">
        {/* Seva grid */}
        <section className="space-y-4">
          <h2 className="font-display text-xl text-maroon">{t('seva.selectSeva')}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {SEVAS.map((seva, index) => {
              const active = selected?.id === seva.id;
              return (
                <motion.button
                  key={seva.id}
                  type="button"
                  onClick={() => setSelected(seva)}
                  aria-pressed={active}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ delay: Math.min(index * 0.04, 0.2) }}
                  className={cn(
                    'card flex flex-col gap-3 p-5 text-left transition-all hover:-translate-y-0.5 hover:shadow-lift',
                    active && 'ring-2 ring-temple-gold',
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-gold-gradient text-maroon-dark">
                      <LotusIcon className="h-6 w-6" />
                    </span>
                    <span className="font-display text-lg text-maroon">
                      {formatINR(seva.amount)}
                    </span>
                  </div>
                  <h3 className="font-display text-base text-maroon">{localised(seva, 'name')}</h3>
                  <p className="flex-1 text-sm leading-relaxed text-slate">
                    {localised(seva, 'description')}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {seva.durationMin > 0 && (
                      <Badge tone="neutral" icon={<Clock className="h-3 w-3" />}>
                        {seva.durationMin} {t('common.minutes')}
                      </Badge>
                    )}
                    <Badge tone="green" icon={<Users className="h-3 w-3" />}>
                      {seva.dailyCapacity} {t('seva.perDay')}
                    </Badge>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </section>

        {/* Booking form */}
        <aside>
          <Card className="sticky top-20 space-y-5">
            <CardTitle>{selected ? localised(selected, 'name') : t('seva.selectSeva')}</CardTitle>

            {!selected && (
              <p className="rounded-lg bg-ivory p-4 text-sm text-slate">{t('seva.selectSeva')}</p>
            )}

            {selected && (
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <div>
                  <p className="mb-2 text-sm font-semibold text-charcoal">{t('seva.selectDate')}</p>
                  <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                    {dates.map((d) => {
                      const active = d.toDateString() === date.toDateString();
                      return (
                        <button
                          key={d.toISOString()}
                          type="button"
                          onClick={() => setDate(d)}
                          className={cn(
                            'flex min-w-[3.5rem] flex-col items-center rounded-lg border-2 px-2 py-1.5 transition-colors',
                            active
                              ? 'border-temple-gold bg-temple-gold/10'
                              : 'border-maroon/10 hover:border-temple-gold/50',
                          )}
                        >
                          <span className="text-[0.6rem] uppercase text-slate">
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
                  <span className="text-sm text-slate">Total</span>
                  <span className="font-display text-xl text-maroon">
                    {formatINR(selected.amount)}
                  </span>
                </div>

                <Button type="submit" fullWidth loading={submitting}>
                  {t('seva.bookSeva')}
                </Button>
                <PrototypeNote />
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
      <dd className={cn('text-sm font-semibold text-maroon', mono && 'font-mono')}>{value}</dd>
    </div>
  );
}
