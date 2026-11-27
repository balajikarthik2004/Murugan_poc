import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { toast } from 'sonner';
import { Check, Clock, Users } from 'lucide-react';
import {
  addDays,
  slotLabel,
  type TimeSlot,
  type TokenPriority,
} from '@shared/index';
import { bookToken, getQueueLines, getSlots } from '@/lib/services';
import { useLiveCrowd } from '@/hooks';
import { useBookingStore } from '@/store/bookingStore';
import {
  Badge,
  Button,
  Card,
  CardTitle,
  Input,
  LiveBadge,
  Select,
  Skeleton,
} from '@/components/ui';
import { PageHeader, PrototypeNote } from '@/components/common';
import { cn } from '@/lib/cn';
import { dateLocale } from '@/i18n';

type Step = 'slot' | 'details' | 'done';

interface FormValues {
  name: string;
  phone: string;
  count: number;
  priority: TokenPriority;
}

export default function DarshanPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const setToken = useBookingStore((s) => s.setToken);
  const activeToken = useBookingStore((s) => s.activeToken);

  const [step, setStep] = useState<Step>('slot');
  const [date, setDate] = useState(() => new Date());
  const [slots, setSlots] = useState<TimeSlot[] | null>(null);
  const [slot, setSlot] = useState<TimeSlot | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const dates = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(new Date(), i)),
    [],
  );

  useEffect(() => {
    let cancelled = false;
    setSlots(null);
    setSlot(null);
    void getSlots(date).then((result) => {
      if (!cancelled) setSlots(result);
    });
    return () => {
      cancelled = true;
    };
  }, [date]);

  const form = useForm<FormValues>({
    defaultValues: { name: '', phone: '', count: 1, priority: 'regular' },
  });

  async function onSubmit(values: FormValues) {
    if (!slot) return;
    setSubmitting(true);
    try {
      const token = await bookToken({
        name: values.name,
        phone: values.phone,
        count: Number(values.count),
        slot,
        priority: values.priority,
        date,
      });
      setToken(token);
      setStep('done');
      toast.success(t('darshan.confirmed'));
    } catch {
      toast.error(t('darshan.errorSlotFull'));
      setStep('slot');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHeader
        title={t('darshan.title')}
        subtitle={t('darshan.subtitle')}
        action={
          activeToken && step !== 'done' ? (
            <Button variant="outline" size="sm" onClick={() => navigate('/darshan/status')}>
              {t('darshan.viewStatus')}
            </Button>
          ) : undefined
        }
      />

      <div className="container-page grid gap-8 py-8 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <Stepper step={step} />

          {step === 'slot' && (
            <SlotStep
              dates={dates}
              date={date}
              onDate={setDate}
              slots={slots}
              slot={slot}
              onSlot={setSlot}
              onNext={() => setStep('details')}
            />
          )}

          {step === 'details' && slot && (
            <Card className="space-y-5">
              <CardTitle>{t('darshan.stepDetails')}</CardTitle>
              <div className="rounded-lg bg-ivory p-3 text-sm">
                <p className="text-slate">{t('darshan.slotTime')}</p>
                <p className="font-semibold text-maroon">{slotLabel(slot)}</p>
                <p className="text-xs text-slate">
                  {date.toLocaleDateString(dateLocale, {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                  })}
                </p>
              </div>

              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <Input
                  label={t('darshan.name')}
                  placeholder={t('darshan.namePlaceholder')}
                  required
                  error={form.formState.errors.name?.message}
                  {...form.register('name', {
                    required: t('common.required'),
                    minLength: { value: 3, message: t('common.required') },
                  })}
                />

                <Input
                  label={t('darshan.phone')}
                  placeholder={t('darshan.phonePlaceholder')}
                  inputMode="numeric"
                  required
                  error={form.formState.errors.phone?.message}
                  {...form.register('phone', {
                    required: t('common.required'),
                    pattern: {
                      value: /^[6-9]\d{9}$/,
                      message: t('darshan.phonePlaceholder'),
                    },
                  })}
                />

                <Select
                  label={t('darshan.count')}
                  required
                  {...form.register('count', { valueAsNumber: true })}
                >
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </Select>

                <Select label={t('darshan.priority')} {...form.register('priority')}>
                  <option value="regular">{t('darshan.priorityRegular')}</option>
                  <option value="senior">{t('darshan.prioritySenior')}</option>
                  <option value="differently-abled">{t('darshan.priorityDisabled')}</option>
                  <option value="vip">{t('darshan.priorityVip')}</option>
                </Select>

                <div className="flex gap-3 pt-2">
                  <Button type="button" variant="ghost" onClick={() => setStep('slot')}>
                    {t('common.back')}
                  </Button>
                  <Button type="submit" loading={submitting} fullWidth>
                    {submitting ? t('darshan.booking') : t('darshan.bookToken')}
                  </Button>
                </div>
              </form>
              <PrototypeNote />
            </Card>
          )}

          {step === 'done' && activeToken && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="space-y-5 text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-temple-green/15 text-temple-green">
                  <Check className="h-7 w-7" aria-hidden />
                </div>
                <div>
                  <CardTitle className="text-xl">{t('darshan.confirmed')}</CardTitle>
                  <p className="mt-1 text-sm text-slate">{t('darshan.confirmedBody')}</p>
                </div>

                <div className="mx-auto w-fit rounded-xl bg-white p-4 ring-1 ring-maroon/10">
                  <QRCodeSVG value={activeToken.qrCode} size={176} level="M" />
                </div>

                <dl className="grid grid-cols-2 gap-3 text-left">
                  <Field label={t('darshan.tokenNumber')} value={activeToken.tokenNumber} mono />
                  <Field label={t('darshan.slotTime')} value={activeToken.slotTime} />
                  <Field label={t('darshan.name')} value={activeToken.devotee.name} />
                  <Field
                    label={t('darshan.devotees')}
                    value={String(activeToken.devotee.count)}
                    mono
                  />
                </dl>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button fullWidth onClick={() => navigate('/darshan/status')}>
                    {t('darshan.viewStatus')}
                  </Button>
                  <Button
                    variant="outline"
                    fullWidth
                    onClick={() => {
                      form.reset();
                      setStep('slot');
                    }}
                  >
                    {t('darshan.bookAnother')}
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}
        </div>

        <QueueSidebar />
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- Pieces */

function Stepper({ step }: { step: Step }) {
  const { t } = useTranslation();
  const steps: Array<{ id: Step; label: string }> = [
    { id: 'slot', label: t('darshan.stepSlot') },
    { id: 'details', label: t('darshan.stepDetails') },
    { id: 'done', label: t('darshan.stepConfirm') },
  ];
  const activeIndex = steps.findIndex((s) => s.id === step);

  return (
    <ol className="flex items-center gap-2">
      {steps.map((s, index) => {
        const done = index < activeIndex;
        const active = index === activeIndex;
        return (
          <li key={s.id} className="flex flex-1 items-center gap-2">
            <span
              className={cn(
                'grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold transition-all shadow-2xs',
                done
                  ? 'bg-temple-green text-white'
                  : active
                    ? 'bg-gold-gradient text-white shadow-soft ring-2 ring-temple-gold/30'
                    : 'bg-sand/70 text-slate',
              )}
            >
              {done ? <Check className="h-4 w-4" aria-hidden /> : index + 1}
            </span>
            <span
              className={cn(
                'hidden text-sm font-semibold sm:block',
                active ? 'text-maroon font-bold' : 'text-slate',
              )}
            >
              {s.label}
            </span>
            {index < steps.length - 1 && (
              <span className="h-px flex-1 bg-sand" aria-hidden />
            )}
          </li>
        );
      })}
    </ol>
  );
}

function SlotStep({
  dates,
  date,
  onDate,
  slots,
  slot,
  onSlot,
  onNext,
}: {
  dates: Date[];
  date: Date;
  onDate: (d: Date) => void;
  slots: TimeSlot[] | null;
  slot: TimeSlot | null;
  onSlot: (s: TimeSlot) => void;
  onNext: () => void;
}) {
  const { t } = useTranslation();

  const morning = slots?.filter((s) => Number(s.startTime.split(':')[0]) < 13) ?? [];
  const evening = slots?.filter((s) => Number(s.startTime.split(':')[0]) >= 13) ?? [];

  return (
    <Card className="space-y-6">
      <div>
        <CardTitle className="mb-3">{t('darshan.pickDate')}</CardTitle>
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {dates.map((d) => {
            const active = d.toDateString() === date.toDateString();
            return (
              <button
                key={d.toISOString()}
                type="button"
                onClick={() => onDate(d)}
                className={cn(
                  'flex min-w-[4.5rem] flex-col items-center rounded-2xl border-2 px-3 py-2.5 transition-all shadow-2xs',
                  active
                    ? 'border-temple-gold bg-[#FBEED6] text-maroon font-semibold'
                    : 'border-sand bg-white hover:border-temple-gold/60',
                )}
              >
                <span className="text-[0.65rem] uppercase tracking-wide text-slate">
                  {d.toLocaleDateString(dateLocale, { weekday: 'short' })}
                </span>
                <span className="font-display text-lg text-maroon">{d.getDate()}</span>
                <span className="text-[0.65rem] text-slate">
                  {d.toLocaleDateString(dateLocale, { month: 'short' })}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-4">
        <CardTitle>{t('darshan.pickSlot')}</CardTitle>

        {!slots && (
          <div className="grid gap-2 sm:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        )}

        {slots && (
          <>
            <SlotGroup
              label={t('darshan.morningSlots')}
              slots={morning}
              selected={slot}
              onSelect={onSlot}
            />
            <SlotGroup
              label={t('darshan.eveningSlots')}
              slots={evening}
              selected={slot}
              onSelect={onSlot}
            />
          </>
        )}
      </div>

      <Button disabled={!slot} fullWidth onClick={onNext}>
        {t('common.next')}
      </Button>
    </Card>
  );
}

function SlotGroup({
  label,
  slots,
  selected,
  onSelect,
}: {
  label: string;
  slots: TimeSlot[];
  selected: TimeSlot | null;
  onSelect: (s: TimeSlot) => void;
}) {
  const { t } = useTranslation();
  if (slots.length === 0) return null;

  return (
    <div className="space-y-2">
      <p className="text-xs font-bold uppercase tracking-wider text-temple-saffron">{label}</p>
      <div className="grid gap-2 sm:grid-cols-3">
        {slots.map((s) => {
          const left = s.maxCapacity - s.bookedCount;
          const full = left <= 0 || s.isBlocked;
          const active = selected?.id === s.id;
          return (
            <button
              key={s.id}
              type="button"
              disabled={full}
              onClick={() => onSelect(s)}
              aria-pressed={active}
              className={cn(
                'flex flex-col items-start gap-0.5 rounded-xl border-2 p-3 text-left transition-colors',
                full && 'cursor-not-allowed border-maroon/10 bg-slate/5 opacity-60',
                !full && active && 'border-temple-gold bg-temple-gold/10',
                !full && !active && 'border-maroon/10 hover:border-temple-gold/50',
              )}
            >
              <span className="font-mono text-sm font-semibold text-maroon">{slotLabel(s)}</span>
              {s.specialLabel && (
                <Badge tone="saffron" className="my-0.5">
                  {s.specialLabel}
                </Badge>
              )}
              <span className={cn('text-xs', full ? 'text-temple-crimson' : 'text-slate')}>
                {full ? t('darshan.slotFull') : `${left} ${t('darshan.slotsLeft')}`}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function QueueSidebar() {
  const { t } = useTranslation();
  const { snapshot } = useLiveCrowd();
  const lines = useMemo(() => getQueueLines(), []);

  return (
    <aside className="space-y-4">
      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <CardTitle>{t('darshan.liveQueue')}</CardTitle>
          <LiveBadge label={t('common.live')} />
        </div>

        <div className="flex items-center gap-3 rounded-lg bg-ivory p-3">
          <Clock className="h-5 w-5 text-temple-saffron" aria-hidden />
          <div>
            <p className="text-xs text-slate">{t('crowd.waitTime')}</p>
            <p className="font-display text-xl text-maroon">
              ~{snapshot.estimatedWaitMin} {t('common.minutes')}
            </p>
          </div>
        </div>

        <ul className="space-y-3">
          {lines.map((line) => (
            <li key={line.id} className="space-y-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-medium text-charcoal">{line.name}</span>
                <span className="font-mono text-sm text-maroon">{line.waiting}</span>
              </div>
              <p className="text-xs text-slate">
                <Users className="mr-1 inline h-3 w-3" aria-hidden />
                ~{line.avgWaitMin} {t('common.minutes')} {t('darshan.waitingNow')}
              </p>
            </li>
          ))}
        </ul>
      </Card>
    </aside>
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
