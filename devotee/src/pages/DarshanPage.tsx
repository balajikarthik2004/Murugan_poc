import { DarshanCheckout, DarshanConfirmation } from '@/components/temple/DarshanCheckout';
import { DarshanLabel, DarshanOptions, DarshanSlots } from '@/components/temple/DarshanOptions';
import { type DarshanKind } from '@shared/index';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { ArrowRight, CalendarDays, Check, ChevronDown, Clock, Moon, Sun, Ticket, Users } from 'lucide-react';
import {
  TEMPLE,
  addDays,
  slotLabel,
  to12Hour,
  type TimeSlot,
  type TokenPriority,
} from '@shared/index';
import { type BookTokenInput, getQueueLines, getSlots } from '@/lib/services';
import { useLiveCrowd } from '@/hooks';
import { useBookingStore } from '@/store/bookingStore';
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  Input,
  Select,
} from '@/components/ui';
import { GopuramIcon, PrototypeNote } from '@/components/common';
import { cn } from '@/lib/cn';
import { dateLocale } from '@/i18n';

type Step = 'slot' | 'details' | 'done';
const periods = [
  { id: 'morning', label: 'darshan.morningSlots', Icon: Sun },
  { id: 'evening', label: 'darshan.eveningSlots', Icon: Moon },
] as const;

interface FormValues {
  name: string;
  phone: string;
  count: number;
  priority: TokenPriority;
}

export default function DarshanPage() {
  const { t } = useTranslation();
  const activeToken = useBookingStore((s) => s.activeToken);

  const [step, setStep] = useState<Step>('slot');
  const [date, setDate] = useState<Date | null>(null);
  const [slots, setSlots] = useState<TimeSlot[] | null>(null);
  const [kind, setKind] = useState<DarshanKind | null>(null);
  const [slot, setSlot] = useState<TimeSlot | null>(null);
  const [checkout, setCheckout] = useState<BookTokenInput | null>(null);
  const previousStep = useRef(step);
  const previousDate = useRef(date);
  const stepPanel = useRef<HTMLDivElement>(null);

  const dates = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(new Date(), i)),
    [],
  );

  useEffect(() => {
    if (!date) return;
    let cancelled = false;
    void getSlots(date).then((result) => {
      if (!cancelled) setSlots(result);
    });
    return () => {
      cancelled = true;
    };
  }, [date]);

  useEffect(() => {
    if (previousStep.current !== step || previousDate.current !== date) {
      previousStep.current = step;
      previousDate.current = date;
      stepPanel.current?.focus();
    }
  }, [step, date]);

  function chooseDate(value: Date | null) {
    setSlots(null);
    setSlot(null);
    setKind(null);
    setDate(value);
  }

  const form = useForm<FormValues>({
    defaultValues: { name: '', phone: '', count: 1, priority: 'regular' },
  });

  function onSubmit(values: FormValues) {
    if (!slot || !date || !kind) return;
    setCheckout({ ...values, name: values.name.trim(), count: Number(values.count), slot, darshanKind: kind, date });
  }

  return (
    <>
      <header className="border-b border-temple-gold/30 bg-temple-deep">
        <div className="container-page py-4 sm:py-6">
          <div className="relative isolate overflow-hidden rounded-2xl border border-temple-gold/35 bg-[#082b22] sm:rounded-[1.5rem]">
            <img
              src="/assets/temple/shrine-murugan-illustration.png"
              alt=""
              decoding="async"
              className="absolute inset-y-0 right-0 -z-20 h-full w-full object-cover object-[64%_26%] sm:w-[54%] sm:object-[center_28%]"
            />
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#082b22_0%,#082b22f2_38%,#082b227d_75%,#082b222e_100%)] sm:bg-[linear-gradient(90deg,#082b22_0%,#082b22_43%,#082b22b8_54%,transparent_74%)]" aria-hidden />
            <div className="flex min-h-[13rem] items-center px-5 py-7 sm:min-h-[17rem] sm:px-10 lg:px-12">
              <div className="max-w-[22rem] text-ivory sm:w-[57%] lg:max-w-lg">
                <span className="mb-3 inline-grid h-10 w-10 place-items-center rounded-xl border border-temple-gold/40 bg-temple-gold/10 text-temple-gold-300">
                  <GopuramIcon className="h-5 w-5" />
                </span>
                <h1 className="text-[clamp(1.7rem,4.3vw,3.2rem)] font-bold leading-[1.12] text-ivory">
                  {t('darshan.title')}
                </h1>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-ivory/85 sm:text-base">
                  {t('darshan.subtitle')}
                </p>
                {activeToken && step !== 'done' && (
                  <ButtonLink
                    to="/darshan/status"
                    variant="secondary"
                    className="mt-4"
                    leftIcon={<Ticket className="h-4 w-4" aria-hidden />}
                  >
                    {t('darshan.viewStatus')}
                  </ButtonLink>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container-page grid items-start gap-5 py-5 sm:gap-6 sm:py-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Card className="min-w-0 overflow-hidden rounded-[1.5rem] p-0 sm:p-0">
          <Stepper step={checkout ? 'done' : step === 'slot' && !date ? 'date' : step} />

          <div ref={stepPanel} tabIndex={-1} className="scroll-mt-24 p-4 outline-none sm:p-7">
            {step === 'slot' && (
              <div className="space-y-6">
                <SlotStep
                  key={`${kind}-${date?.toISOString() ?? 'calendar'}`}
                  dates={dates}
                  date={date}
                  onDate={chooseDate}
                  kind={kind}
                  onKind={(next) => { setKind(next); setSlot(null); }}
                  slots={slots}
                  slot={slot}
                  onSlot={setSlot}
                  onNext={() => setStep('details')}
                />
              </div>
            )}

            {step === 'details' && date && slot && kind && (
              <section className="space-y-5" aria-labelledby="darshan-details">
                <DarshanLabel kind={kind} />
                <h2 id="darshan-details" className="text-xl font-semibold sm:text-2xl">{t('darshan.stepDetails')}</h2>
                <div className="flex items-start gap-3 rounded-2xl border border-line bg-ivory p-4">
                  <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-temple-deep" aria-hidden />
                  <div>
                    <p className="num text-sm font-semibold text-temple-deep">{slotLabel(slot)}</p>
                    <p className="mt-0.5 text-sm text-ink-soft">
                      {date.toLocaleDateString(dateLocale, {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                      })}
                    </p>
                  </div>
                </div>

                <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
                  <Input
                    label={t('darshan.name')}
                    placeholder={t('darshan.namePlaceholder')}
                    required
                    error={form.formState.errors.name?.message}
                    {...form.register('name', {
                      required: t('common.required'),
                      validate: name => name.trim().length >= 3 || t('common.required'),
                    })}
                  />

                  <Input
                    label={t('darshan.phone')}
                    placeholder={t('darshan.phonePlaceholder')}
                    type="tel"
                    autoComplete="tel-national"
                    inputMode="numeric"
                    maxLength={10}
                    onInput={({ currentTarget }) => {
                      if (/\D/.test(currentTarget.value)) {
                        currentTarget.value = currentTarget.value.replace(/\D/g, '');
                      }
                    }}
                    onPaste={(event) => {
                      // Normalize formatted numbers before the browser applies maxLength.
                      event.preventDefault();
                      const field = event.currentTarget;
                      const pasted = event.clipboardData.getData('text').trim()
                        .replace(/[\s()-]/g, '').replace(/^\+?91(?=\d{10}$)/, '');
                      const next = field.value.slice(0, field.selectionStart ?? 0) + pasted
                        + field.value.slice(field.selectionEnd ?? field.value.length);
                      if (!/^\d{1,10}$/.test(next)) {
                        form.setError('phone', {
                          message: /\D/.test(next) ? t('darshan.mobileDigits') : t('darshan.mobileLength'),
                        });
                        return;
                      }
                      form.setValue('phone', next, { shouldDirty: true, shouldValidate: true });
                    }}
                    required
                    error={form.formState.errors.phone?.message}
                    {...form.register('phone', {
                      required: t('darshan.mobileRequired'),
                      validate: {
                        digits: value => /^\d+$/.test(value) || t('darshan.mobileDigits'),
                        length: value => value.length === 10 || t('darshan.mobileLength'),
                        prefix: value => /^[6-9]/.test(value) || t('darshan.mobilePrefix'),
                      },
                      onChange: () => {
                        if (!form.formState.isSubmitted && form.formState.errors.phone) {
                          void form.trigger('phone');
                        }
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

                  <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4 sm:col-span-2 sm:justify-end">
                    <Button type="button" variant="ghost" onClick={() => setStep('slot')}>
                      {t('common.back')}
                    </Button>
                    <Button type="submit" className="flex-1 sm:flex-none">
                      {t('darshan.review')}
                    </Button>
                  </div>
                </form>
                <PrototypeNote />
              </section>
            )}

            {checkout && <DarshanCheckout booking={checkout} onEdit={() => setCheckout(null)}
              onSuccess={() => { setCheckout(null); setStep('done'); }} />}
            {step === 'done' && activeToken && (
              <DarshanConfirmation token={activeToken} onReset={() => {
                form.reset();
                chooseDate(null);
                setStep('slot');
              }} />
            )}
          </div>
        </Card>

        <QueueSidebar />
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- Pieces */

function Stepper({ step }: { step: Step | 'date' }) {
  const { t } = useTranslation();
  const steps: Array<{ id: Step | 'date'; label: string }> = [
    { id: 'date', label: t('darshan.pickDate') },
    { id: 'slot', label: t('darshan.typeTime') },
    { id: 'details', label: t('darshan.stepDetails') },
    { id: 'done', label: t('darshan.stepConfirm') },
  ];
  const activeIndex = steps.findIndex((s) => s.id === step);

  return (
    <ol className="grid grid-cols-4 gap-2 border-b border-line bg-[#f5f0e5] px-3 py-4 sm:gap-4 sm:px-7">
      {steps.map((s, index) => {
        const done = index < activeIndex;
        const active = index === activeIndex;
        return (
          <li
            key={s.id}
            aria-current={active ? 'step' : undefined}
            className="flex min-w-0 flex-col items-center gap-1.5 text-center sm:flex-row sm:gap-2.5 sm:text-left"
          >
            <span
              aria-hidden="true"
              className={cn(
                'num grid h-7 w-7 shrink-0 place-items-center rounded-full border text-xs font-bold sm:h-8 sm:w-8',
                active || done
                  ? 'border-temple-deep bg-temple-deep text-ivory'
                  : 'border-line bg-ivory-hi text-ink-soft',
              )}
            >
              {done ? <Check className="h-4 w-4" aria-hidden /> : index + 1}
            </span>
            <span
              className={cn(
                'text-xs leading-tight sm:text-sm',
                active ? 'font-bold text-temple-deep' : 'font-medium text-ink-soft',
              )}
            >
              {s.label}
            </span>
            {index < steps.length - 1 && (
              <span className="hidden h-px flex-1 bg-line sm:block" aria-hidden />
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
  kind,
  onKind,
  slots,
  slot,
  onSlot,
  onNext,
}: {
  dates: Date[];
  date: Date | null;
  onDate: (d: Date | null) => void;
  kind: DarshanKind | null;
  onKind: (kind: DarshanKind | null) => void;
  slots: TimeSlot[] | null;
  slot: TimeSlot | null;
  onSlot: (s: TimeSlot | null) => void;
  onNext: () => void;
}) {
  const { t } = useTranslation();

  if (!date) {
    return (
      <fieldset>
        <legend className="mb-3 font-display text-xl font-semibold text-temple-deep sm:text-2xl">
          {t('darshan.pickDate')}
        </legend>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
          {dates.map((d, index) => (
            <button
              key={d.toISOString()}
              type="button"
              aria-label={d.toLocaleDateString(dateLocale, { dateStyle: 'full' })}
              onClick={() => onDate(d)}
              className={cn(
                'flex min-w-0 flex-col items-center rounded-xl border px-1 py-3 text-center leading-tight transition-colors hover:border-temple-deep/45 hover:bg-ivory',
                index === 0 ? 'border-temple-gold/60 bg-[#f8f1e0]' : 'border-line bg-ivory-hi',
              )}
            >
              <span className="text-[0.7rem] text-ink-soft">
                {index === 0 ? t('common.today') : d.toLocaleDateString(dateLocale, { weekday: 'short' })}
              </span>
              <span className="num my-0.5 text-lg font-bold text-temple-deep">
                {d.toLocaleDateString(dateLocale, { day: 'numeric' })}
              </span>
              <span className="text-[0.7rem] text-ink-soft">
                {d.toLocaleDateString(dateLocale, { month: 'short' })}
              </span>
            </button>
          ))}
        </div>
      </fieldset>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-1.5 rounded-xl border border-line bg-ivory px-3 py-2 sm:px-4">
        <p className="flex min-w-0 items-center gap-2 text-sm font-semibold text-temple-deep">
          <CalendarDays className="h-4 w-4 shrink-0" aria-hidden />
          {date.toLocaleDateString(dateLocale, { dateStyle: 'long' })}
        </p>
        <Button size="sm" variant="ghost" onClick={() => onDate(null)}>
          {t('darshan.changeDate')}
        </Button>
      </div>

      <DarshanOptions value={kind} onChange={onKind} />

      {kind && <section aria-labelledby="darshan-slots" aria-busy={!slots} className="space-y-3">
        <h2 id="darshan-slots" className="text-xl font-semibold sm:text-2xl">{t('darshan.pickSlot')}</h2>
        <DarshanSlots kind={kind} slots={slots} selected={slot} onSelect={onSlot} />
      </section>}

      {slot && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
          <div>
            <p className="text-xs font-medium text-ink-soft">{t('darshan.slotTime')}</p>
            <p className="num text-sm font-semibold text-temple-deep">{slotLabel(slot)}</p>
          </div>
          <Button onClick={onNext} rightIcon={<ArrowRight className="h-4 w-4" aria-hidden />}>
            {t('common.next')}
          </Button>
        </div>
      )}
    </div>
  );
}

function QueueSidebar() {
  const { t } = useTranslation();
  const { snapshot } = useLiveCrowd();
  const lines = useMemo(() => getQueueLines(), []);

  return (
    <aside className="min-w-0">
      <Card className="overflow-hidden rounded-[1.5rem] p-0 sm:p-0">
        <div className="bg-temple-deep px-5 py-4 text-ivory">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-ivory">{t('darshan.liveQueue')}</h2>
            <Badge>{t('landing.demo')}</Badge>
          </div>
          <div className="mt-3 flex items-center gap-3 border-t border-ivory/20 pt-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-ivory/10 text-temple-gold-300">
              <Clock className="h-4 w-4" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-ivory/80">{t('crowd.waitTime')}</p>
              <p className="num text-xl font-bold">
                ~{snapshot.estimatedWaitMin} <span className="text-sm font-medium">{t('common.minutes')}</span>
              </p>
            </div>
          </div>
        </div>

        <section className="px-5 pb-4 pt-4" aria-labelledby="darshan-hours">
          <h2 id="darshan-hours" className="text-lg font-semibold">{t('landing.hours')}</h2>
          <dl className="mt-2 grid grid-cols-2 gap-2">
            {periods.map(({ id, label, Icon }) => {
              const { open, close } = TEMPLE.timings[id];
              return (
                <div key={id} className="rounded-xl border border-line bg-ivory px-2.5 py-2">
                  <dt className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
                    <Icon className="h-3.5 w-3.5 shrink-0 text-temple-gold-700" aria-hidden />
                    {t(label)}
                  </dt>
                  <dd className="num mt-1 flex flex-wrap gap-x-1 text-xs font-semibold text-temple-deep">
                    <time dateTime={open}>{to12Hour(open)}</time>
                    <span>&ndash;</span>
                    <time dateTime={close}>{to12Hour(close)}</time>
                  </dd>
                </div>
              );
            })}
          </dl>
          <p className="mt-2 text-xs leading-relaxed text-ink-soft">{t('landing.poojaScheduleNote')}</p>
        </section>

        <details className="group border-t border-line">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-5 py-2.5 text-sm font-semibold text-temple-deep hover:bg-ivory [&::-webkit-details-marker]:hidden">
            <Users className="h-4 w-4 shrink-0" aria-hidden />
            {t('darshan.queueDetails')}
            <ChevronDown className="ml-auto h-4 w-4 shrink-0 group-open:rotate-180" aria-hidden />
          </summary>
          <ul className="divide-y divide-line px-5 pb-2">
            {lines.map((line) => (
              <li key={line.id} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 py-2 text-xs">
                <span className="font-medium text-temple-deep">{line.name}</span>
                <span className="num text-ink-soft">
                  {t('darshan.waitingNow', { count: line.waiting })} &middot; ~{line.avgWaitMin} {t('common.minutes')}
                </span>
              </li>
            ))}
          </ul>
        </details>
        <ButtonLink
          to="/crowd"
          variant="ghost"
          className="w-full justify-between rounded-none border-t border-line"
          rightIcon={<ArrowRight className="h-4 w-4" aria-hidden />}
        >
          {t('nav.crowd')}
        </ButtonLink>
      </Card>
    </aside>
  );
}
