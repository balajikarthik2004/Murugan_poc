import { DarshanLabel, DarshanOptions } from '@/components/temple/DarshanOptions';
import { allowsDarshan, type DarshanKind } from '@shared/index';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  MapPin,
  Minus,
  Plus,
  QrCode,
  ShieldCheck,
  Sparkles,
  Sun,
  Sunset,
  Ticket,
  Users,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { DENSITY_COLORS, TEMPLE, type TimeSlot, type TokenPriority } from '@shared/index';
import { bookToken, getSlots } from '@/lib/services';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { useBookingStore } from '@/store/bookingStore';
import { useLiveCrowd, useLocalisedField } from '@/hooks';
import { Badge, Skeleton } from '@/components/ui';
import { CrowdMeter } from '@/components/common';
import { dateLocale } from '@/i18n';
import { cn } from '@/lib/cn';

const PRIORITIES: Array<{ value: TokenPriority; key: string }> = [
  { value: 'regular', key: 'darshan.priorityRegular' },
  { value: 'senior', key: 'darshan.prioritySenior' },
  { value: 'differently-abled', key: 'darshan.priorityDisabled' },
];

function nextDays(count = 7): Date[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Array.from({ length: count }, (_, i) => {
    const day = new Date(today);
    day.setDate(day.getDate() + i);
    return day;
  });
}

export default function AccountDarshanPage() {
  const { t } = useTranslation();
  const profile = useDevoteeAuthStore((s) => s.profile)!;
  const activeToken = useBookingStore((s) => s.activeToken);
  const setToken = useBookingStore((s) => s.setToken);
  const localised = useLocalisedField();
  const { snapshot } = useLiveCrowd();

  const days = useMemo(() => nextDays(), []);
  const [date, setDate] = useState(days[0]);
  const [slots, setSlots] = useState<TimeSlot[] | null>(null);
  const [kind, setKind] = useState<DarshanKind | null>(null);
  const [slot, setSlot] = useState<TimeSlot | null>(null);
  const [count, setCount] = useState(1);
  const [priority, setPriority] = useState<TokenPriority>('regular');
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    let live = true;
    setSlots(null);
    setSlot(null);
    void getSlots(date).then((result) => {
      if (live) setSlots(result);
    });
    return () => {
      live = false;
    };
  }, [date]);

  async function confirm() {
    if (!slot || !kind) return;
    setBooking(true);
    try {
      const token = await bookToken({
        name: profile.name,
        phone: profile.phone,
        count,
        slot,
        darshanKind: kind,
        priority,
        date,
      });
      setToken(token);
      toast.success(t('darshan.confirmed'));
    } catch {
      toast.error(t('darshan.errorSlotFull'));
      void getSlots(date).then(setSlots);
    } finally {
      setBooking(false);
    }
  }

  const grouped = useMemo(() => {
    if (!slots || !kind) return null;
    const open = slots.filter((s) => !s.isBlocked && allowsDarshan(kind, s));
    return {
      morning: open.filter((s) => Number(s.startTime.slice(0, 2)) < 13),
      evening: open.filter((s) => Number(s.startTime.slice(0, 2)) >= 13),
    };
  }, [slots, kind]);

  const currentStep = activeToken ? 4 : slot ? 3 : 2;
  const densityColor = DENSITY_COLORS[snapshot.overallDensity] ?? '#16834A';

  return (
    <div className="space-y-7 pb-8">
      {/* ---------------------------------- Reference Editorial Booking Header */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/account"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E2D5] bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 shadow-xs transition-colors hover:border-[#0B2F25]/35 hover:text-[#0B2F25]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            Back to {t('hub.nav.dashboard')}
          </Link>
          <span className="inline-flex items-center rounded-full border border-[#E8E2D5] bg-[#FAF6F0] px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#C48437]">
            E-DARSHAN BOOKING
          </span>
        </div>

        <div>
          <h1 className="omg-heading text-3xl font-bold tracking-tight text-[#0B2F25] lg:text-4xl">
            {t('darshan.title')}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            {t('darshan.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E2D5] bg-white px-3 py-1.5 font-semibold text-[#0B2F25]">
            <MapPin className="h-3.5 w-3.5 text-[#C48437]" aria-hidden />
            {localised(TEMPLE, 'name')} · {t('landing.city')}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E2D5] bg-white px-3 py-1.5 font-semibold text-[#0B2F25]">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: densityColor }} />
            {t(`density.${snapshot.overallDensity}`)} · ~{snapshot.estimatedWaitMin} mins
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E2D5] bg-white px-3 py-1.5 font-semibold text-[#0B2F25]">
            <QrCode className="h-3.5 w-3.5 text-[#165B43]" aria-hidden />
            Instant QR E-Pass
          </span>
        </div>
      </header>

      {/* ----------------------------------------- 4-Step Progress Strip */}
      <div className="grid grid-cols-2 gap-2.5 rounded-3xl border border-[#E8E2D5] bg-white p-3 shadow-xs sm:grid-cols-4">
        {[
          { num: 1, label: t('darshan.pickDate') },
          { num: 2, label: t('darshan.typeTime') },
          { num: 3, label: t('darshan.stepDetails') },
          { num: 4, label: t('darshan.stepConfirm') },
        ].map((step) => {
          const done = step.num < currentStep;
          const active = step.num === currentStep;
          return (
            <div
              key={step.num}
              className={cn(
                'flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-xs font-semibold transition-colors',
                active
                  ? 'bg-[#0B2F25] text-white shadow-xs'
                  : done
                    ? 'bg-[#FFF8EB] text-[#0B2F25]'
                    : 'bg-[#FAF6F0]/80 text-slate-500',
              )}
            >
              <span
                className={cn(
                  'grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold',
                  active
                    ? 'bg-[#C48437] text-white'
                    : done
                      ? 'bg-[#0B2F25] text-white'
                      : 'bg-white text-slate-500',
                )}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : step.num}
              </span>
              <span className="truncate">{step.label}</span>
            </div>
          );
        })}
      </div>

      {/* ----------------------------------------- Main 2-Column Booking Flow */}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-5">
          <section className="rounded-3xl border border-[#E8E2D5] bg-white p-5 shadow-xs sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-[#0B2F25] text-xs font-bold text-white">
                  1
                </span>
                <h2 className="omg-heading text-base font-bold text-[#0B2F25]">
                  {t('darshan.pickDate')}
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                <CalendarDays className="h-3.5 w-3.5 text-[#C48437]" aria-hidden />
                Next 7 days
              </span>
            </div>

            <div className="no-scrollbar mask-fade-r -mx-1 flex gap-2.5 overflow-x-auto px-1 pb-1">
              {days.map((day) => {
                const selected = day.toDateString() === date.toDateString();
                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    onClick={() => { if (day !== date) { setKind(null); setDate(day); } }}
                    aria-pressed={selected}
                    className={cn(
                      'flex w-[5.25rem] shrink-0 flex-col items-center gap-0.5 rounded-2xl border px-2 py-3 transition-all',
                      selected
                        ? 'border-[#0B2F25] bg-[#0B2F25] text-white shadow-md'
                        : 'border-[#E8E2D5] bg-[#FAF6F0]/60 text-slate-600 hover:-translate-y-0.5 hover:border-[#C48437] hover:bg-white',
                    )}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider">
                      {day.toLocaleDateString(dateLocale, { weekday: 'short' })}
                    </span>
                    <span
                      className={cn(
                        'omg-heading num text-xl font-extrabold',
                        selected ? 'text-[#F0BE60]' : 'text-[#0B2F25]',
                      )}
                    >
                      {day.getDate()}
                    </span>
                    <span className="text-[10px] font-medium">
                      {day.toLocaleDateString(dateLocale, { month: 'short' })}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Pick a slot */}
          <section className="rounded-3xl border border-[#E8E2D5] bg-white p-5 shadow-xs sm:p-6">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#0B2F25] text-xs font-bold text-white">
                2
              </span>
              <h2 className="omg-heading text-base font-bold text-[#0B2F25]">
                {t('darshan.typeTime')}
              </h2>
            </div>

            <DarshanOptions value={kind} onChange={(next) => { setKind(next); setSlot(null); }} />
            {kind && <h3 className="my-4 font-semibold">{t('darshan.pickSlot')}</h3>}
            {!kind ? null : !grouped ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {Array.from({ length: 6 }, (_, i) => (
                  <Skeleton key={i} className="h-16 rounded-2xl" />
                ))}
              </div>
            ) : (
              <div className="space-y-5">
                {(['morning', 'evening'] as const).map((part) =>
                  grouped[part].length === 0 ? null : (
                    <div key={part}>
                      <p className="mb-2.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#C48437]">
                        {part === 'morning' ? (
                          <Sun className="h-3.5 w-3.5" aria-hidden />
                        ) : (
                          <Sunset className="h-3.5 w-3.5" aria-hidden />
                        )}
                        {t(`darshan.${part}Slots`)}
                      </p>
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                        {grouped[part].map((item) => {
                          const left = item.maxCapacity - item.bookedCount;
                          const full = left <= 0;
                          const selected = slot?.id === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              disabled={full}
                              onClick={() => setSlot(item)}
                              aria-pressed={selected}
                              className={cn(
                                'relative flex flex-col items-start gap-1 rounded-2xl border px-4 py-3 text-start transition-all',
                                full &&
                                  'cursor-not-allowed border-[#E8E2D5] bg-[#FAF6F0] opacity-55',
                                !full &&
                                  selected &&
                                  'border-[#0B2F25] bg-[#0B2F25] text-white shadow-md',
                                !full &&
                                  !selected &&
                                  'border-[#E8E2D5] bg-white hover:-translate-y-0.5 hover:border-[#C48437]',
                              )}
                            >
                              {selected && (
                                <span className="absolute right-2.5 top-2.5 grid h-5 w-5 place-items-center rounded-full bg-[#C48437] text-white">
                                  <Check className="h-3 w-3" />
                                </span>
                              )}
                              <span
                                className={cn(
                                  'num text-sm font-bold',
                                  selected ? 'text-white' : 'text-[#0B2F25]',
                                )}
                              >
                                {item.startTime} – {item.endTime}
                              </span>
                              <span
                                className={cn(
                                  'text-[11px] font-medium',
                                  selected ? 'text-[#F0BE60]' : 'text-slate-500',
                                )}
                              >
                                {full ? t('darshan.slotFull') : `${left} ${t('darshan.slotsLeft')}`}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ),
                )}
              </div>
            )}
          </section>

          {/* 3. Devotee details */}
          <section className="rounded-3xl border border-[#E8E2D5] bg-white p-5 shadow-xs sm:p-6">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#0B2F25] text-xs font-bold text-white">
                3
              </span>
              <h2 className="omg-heading text-base font-bold text-[#0B2F25]">
                {t('darshan.stepDetails')}
              </h2>
            </div>

            <div className="flex flex-wrap items-start gap-x-8 gap-y-5">
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  {t('darshan.count')}
                </p>
                <div className="inline-flex items-center gap-1 rounded-full border border-[#E8E2D5] bg-[#FAF6F0] p-1">
                  <button
                    type="button"
                    onClick={() => setCount((c) => Math.max(1, c - 1))}
                    aria-label="Decrease devotee count"
                    className="grid h-8 w-8 place-items-center rounded-full bg-white text-[#0B2F25] shadow-xs hover:bg-[#F3EBDD]"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden />
                  </button>
                  <span className="w-10 text-center num text-sm font-bold text-[#0B2F25]">
                    {count}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCount((c) => Math.min(10, c + 1))}
                    aria-label="Increase devotee count"
                    className="grid h-8 w-8 place-items-center rounded-full bg-white text-[#0B2F25] shadow-xs hover:bg-[#F3EBDD]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden />
                  </button>
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  {t('darshan.priority')}
                </p>
                <div className="flex flex-wrap gap-2">
                  {PRIORITIES.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setPriority(item.value)}
                      aria-pressed={priority === item.value}
                      className={cn(
                        'rounded-full border px-4 py-2 text-xs font-semibold transition-all',
                        priority === item.value
                          ? 'border-[#0B2F25] bg-[#0B2F25] text-white shadow-xs'
                          : 'border-[#E8E2D5] bg-white text-slate-600 hover:border-[#C48437] hover:text-[#0B2F25]',
                      )}
                    >
                      {t(item.key)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* ----------------------------------------- Sticky Summary & QR Rail */}
        <div className="space-y-5 xl:sticky xl:top-6 xl:self-start">
          {/* Dark Emerald Summary & Confirm Card */}
          <section className="overflow-hidden rounded-3xl border border-[#D99628]/35 bg-gradient-to-br from-[#0F3F31] via-[#0B2F25] to-[#072019] p-6 text-white shadow-lg">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#F0BE60]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                {t('hub.pooja.review')}
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-[#F0BE60]">
                Free Entry
              </span>
            </div>

            <h3 className="omg-heading mt-2 text-lg font-bold text-white">
              {localised(TEMPLE, 'name')}
            </h3>

            {kind && <div className="mt-3 text-sm text-white"><DarshanLabel kind={kind} /></div>}
            <dl className="mt-4 space-y-2.5 rounded-2xl border border-white/10 bg-white/10 p-4 text-xs backdrop-blur-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-white/70">{t('darshan.name')}</dt>
                <dd className="font-bold text-white">{profile.name}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-white/70">{t('darshan.pickDate')}</dt>
                <dd className="font-bold text-white">
                  {date.toLocaleDateString(dateLocale, {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-white/70">{t('darshan.slotTime')}</dt>
                <dd className="num font-bold text-[#F0BE60]">
                  {slot ? `${slot.startTime} – ${slot.endTime}` : 'Select a slot'}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-white/70">{t('darshan.devotees')}</dt>
                <dd className="num font-bold text-white">{count}</dd>
              </div>
            </dl>

            <button
              type="button"
              disabled={!kind || !slot || booking}
              onClick={confirm}
              className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D99628] to-[#C48437] px-6 text-sm font-bold text-white shadow-md shadow-black/20 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {booking ? t('darshan.booking') : t('darshan.bookToken')}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </button>

            {!slot && (
              <p className="mt-2.5 text-center text-[11px] text-white/65">
                {t(kind ? 'darshan.pickSlot' : 'darshan.options')}
              </p>
            )}
          </section>

          {/* Active QR token card */}
          {activeToken ? (
            <section className="rounded-3xl border border-[#E8E2D5] bg-white p-5 shadow-xs">
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#C48437]">
                  {t('hub.dash.activeToken')}
                </p>
                <Badge tone="gold">{t(`darshan.status.${activeToken.status}`)}</Badge>
              </div>

              <div className="space-y-3">
                <div className="mx-auto w-fit rounded-2xl border border-[#E8E2D5] bg-[#FAF6F0] p-3">
                  <QRCodeSVG value={activeToken.qrCode} size={124} level="M" />
                </div>
                <p className="text-center code text-base font-bold text-[#0B2F25]">
                  {activeToken.tokenNumber}
                  {activeToken.darshanKind && <DarshanLabel kind={activeToken.darshanKind} />}
                </p>
                <p className="flex items-start gap-2 rounded-xl bg-[#FAF6F0] p-3 text-[11px] leading-relaxed text-slate-600">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#165B43]" aria-hidden />
                  {t('darshan.confirmedBody')}
                </p>
                <Link
                  to="/darshan/status"
                  className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-[#0B2F25] px-4 text-xs font-bold text-white transition-colors hover:bg-[#0D3B2E]"
                >
                  {t('darshan.viewStatus')}
                  <ArrowRight className="h-3.5 w-3.5 text-[#F0BE60]" aria-hidden />
                </Link>
              </div>
            </section>
          ) : (
            <section className="rounded-3xl border border-dashed border-[#E8E2D5] bg-white/80 p-5 text-center">
              <Ticket className="mx-auto h-7 w-7 text-[#C48437]" aria-hidden />
              <p className="mt-2 text-xs font-semibold text-[#0B2F25]">
                {t('hub.dash.noToken')}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">{t('hub.dash.noTokenBody')}</p>
            </section>
          )}

          {/* Live crowd + guidelines */}
          <section className="rounded-3xl border border-[#E8E2D5] bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center gap-2">
              <Users className="h-4 w-4 text-[#C48437]" aria-hidden />
              <h3 className="omg-heading text-sm font-bold text-[#0B2F25]">
                {t('hub.dash.atTemple')}
              </h3>
            </div>
            <CrowdMeter level={snapshot.overallDensity} />
            <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-600">
              <Clock className="h-3.5 w-3.5 text-[#C48437]" aria-hidden />
              {t('hub.dash.wait', { minutes: snapshot.estimatedWaitMin })}
            </p>
            <div className="mt-4 flex items-start gap-2 rounded-2xl bg-[#FAF6F0] p-3 text-[11px] text-slate-600">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0B2F25]" aria-hidden />
              <span>{t('darshan.confirmedBody')}</span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
