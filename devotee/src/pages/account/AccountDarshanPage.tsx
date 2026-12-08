import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowRight, Check, Clock, ShieldCheck, Ticket, Users } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import type { TimeSlot, TokenPriority } from '@shared/index';
import { bookToken, getSlots } from '@/lib/services';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { useBookingStore } from '@/store/bookingStore';
import { useLiveCrowd } from '@/hooks';
import { Badge, Skeleton } from '@/components/ui';
import { CrowdMeter } from '@/components/common';
import { HubBanner } from '@/components/account/HubBanner';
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
  const { snapshot } = useLiveCrowd();

  const days = useMemo(() => nextDays(), []);
  const [date, setDate] = useState(days[0]);
  const [slots, setSlots] = useState<TimeSlot[] | null>(null);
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
    if (!slot) return;
    setBooking(true);
    try {
      const token = await bookToken({
        name: profile.name,
        phone: profile.phone,
        count,
        slot,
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
    if (!slots) return null;
    const open = slots.filter((s) => !s.isBlocked);
    return {
      morning: open.filter((s) => Number(s.startTime.slice(0, 2)) < 13),
      evening: open.filter((s) => Number(s.startTime.slice(0, 2)) >= 13),
    };
  }, [slots]);

  const currentStep = activeToken ? 4 : slot ? 3 : 2;

  return (
    <div className="space-y-6">
      <HubBanner
        variant="dark"
        eyebrow={t('hub.nav.darshan')}
        title={t('darshan.title')}
        subtitle={t('darshan.subtitle')}
        backTo="/account"
        backLabel={t('hub.nav.dashboard')}
      />

      {/* ----------------------------------------- 4-step progress strip */}
      <div className="omg-card grid grid-cols-2 gap-2 p-3 sm:grid-cols-4">
        {[
          { num: 1, label: t('darshan.pickDate') },
          { num: 2, label: t('darshan.pickSlot') },
          { num: 3, label: t('darshan.stepDetails') },
          { num: 4, label: t('darshan.stepConfirm') },
        ].map((step) => {
          const done = step.num < currentStep;
          const active = step.num === currentStep;
          return (
            <div
              key={step.num}
              className={cn(
                'flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold',
                active
                  ? 'bg-[#0B2F25] text-white'
                  : done
                    ? 'bg-[#FFF8EB] text-[#0B2F25]'
                    : 'bg-[#FAF6F0] text-[#756E65]',
              )}
            >
              <span
                className={cn(
                  'grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold',
                  active
                    ? 'bg-[#C48437] text-white'
                    : done
                      ? 'bg-[#0B2F25] text-white'
                      : 'bg-white text-[#756E65]',
                )}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : step.num}
              </span>
              <span className="truncate">{step.label}</span>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          {/* ------------------------------------------------- 1. Pick a day */}
          <section className="omg-card p-5">
            <div className="mb-3.5 flex items-center gap-2.5">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#0B2F25] text-xs font-bold text-white">
                1
              </span>
              <h2 className="omg-heading text-base font-bold text-[#0B2F25]">
                {t('darshan.pickDate')}
              </h2>
            </div>

            <div className="no-scrollbar mask-fade-r -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              {days.map((day) => {
                const selected = day.toDateString() === date.toDateString();
                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    onClick={() => setDate(day)}
                    aria-pressed={selected}
                    className={cn(
                      'flex w-[4.75rem] shrink-0 flex-col items-center gap-0.5 rounded-xl border px-2 py-2.5 transition-all',
                      selected
                        ? 'border-[#0B2F25] bg-[#0B2F25] text-white shadow-sm'
                        : 'border-[#E8E2D5] bg-[#FAF6F0]/60 text-[#756E65] hover:border-[#C48437]',
                    )}
                  >
                    <span className="text-[10px] font-semibold uppercase tracking-wide">
                      {day.toLocaleDateString(dateLocale, { weekday: 'short' })}
                    </span>
                    <span
                      className={cn(
                        'num text-lg font-bold',
                        selected ? 'text-[#F0BE60]' : 'text-[#0B2F25]',
                      )}
                    >
                      {day.getDate()}
                    </span>
                    <span className="text-[10px]">
                      {day.toLocaleDateString(dateLocale, { month: 'short' })}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* ------------------------------------------------ 2. Pick a slot */}
          <section className="omg-card p-5">
            <div className="mb-3.5 flex items-center gap-2.5">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#0B2F25] text-xs font-bold text-white">
                2
              </span>
              <h2 className="omg-heading text-base font-bold text-[#0B2F25]">
                {t('darshan.pickSlot')}
              </h2>
            </div>

            {!grouped ? (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {Array.from({ length: 6 }, (_, i) => (
                  <Skeleton key={i} className="h-14" />
                ))}
              </div>
            ) : (
              <div className="space-y-5">
                {(['morning', 'evening'] as const).map((part) =>
                  grouped[part].length === 0 ? null : (
                    <div key={part}>
                      <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#C48437]">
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
                                'relative flex flex-col items-start gap-0.5 rounded-xl border px-3.5 py-2.5 text-start transition-all',
                                full && 'cursor-not-allowed border-[#E8E2D5] bg-[#FAF6F0] opacity-55',
                                !full &&
                                  selected &&
                                  'border-[#0B2F25] bg-[#0B2F25] text-white shadow-sm',
                                !full &&
                                  !selected &&
                                  'border-[#E8E2D5] bg-white hover:border-[#C48437]',
                              )}
                            >
                              {selected && (
                                <span className="absolute right-2.5 top-2.5 grid h-4 w-4 place-items-center rounded-full bg-[#C48437] text-white">
                                  <Check className="h-2.5 w-2.5" />
                                </span>
                              )}
                              <span
                                className={cn(
                                  'num text-sm font-bold',
                                  selected ? 'text-white' : 'text-[#0B2F25]',
                                )}
                              >
                                {item.startTime}
                              </span>
                              <span
                                className={cn(
                                  'text-[11px]',
                                  selected ? 'text-[#F0BE60]' : 'text-[#756E65]',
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

          {/* --------------------------------------------- 3. Devotee details */}
          <section className="omg-card p-5">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#0B2F25] text-xs font-bold text-white">
                3
              </span>
              <h2 className="omg-heading text-base font-bold text-[#0B2F25]">
                {t('darshan.stepDetails')}
              </h2>
            </div>

            <div className="flex flex-wrap items-start gap-x-8 gap-y-4">
              <div>
                <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-[#756E65]">
                  {t('darshan.count')}
                </p>
                <div className="inline-flex items-center gap-1 rounded-full border border-[#E8E2D5] bg-[#FAF6F0] p-1">
                  <button
                    type="button"
                    onClick={() => setCount((c) => Math.max(1, c - 1))}
                    aria-label="-"
                    className="grid h-8 w-8 place-items-center rounded-full bg-white text-base font-bold text-[#0B2F25] shadow-xs hover:bg-[#F3EBDD]"
                  >
                    −
                  </button>
                  <span className="w-10 text-center num text-sm font-bold text-[#0B2F25]">
                    {count}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCount((c) => Math.min(10, c + 1))}
                    aria-label="+"
                    className="grid h-8 w-8 place-items-center rounded-full bg-white text-base font-bold text-[#0B2F25] shadow-xs hover:bg-[#F3EBDD]"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-[#756E65]">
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
                        'rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors',
                        priority === item.value
                          ? 'border-[#0B2F25] bg-[#0B2F25] text-white'
                          : 'border-[#E8E2D5] bg-white text-[#756E65] hover:border-[#C48437]',
                      )}
                    >
                      {t(item.key)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={!slot || booking}
              onClick={confirm}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0B2F25] px-6 py-3 text-sm font-bold text-white shadow-md shadow-[#0B2F25]/25 transition-colors hover:bg-[#0D3B2E] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {booking ? t('darshan.booking') : t('darshan.bookToken')}
              <ArrowRight className="h-4 w-4 text-[#F0BE60]" aria-hidden />
            </button>
          </section>
        </div>

        {/* ------------------------------------------------------ Sticky Side Rail */}
        <div className="space-y-5">
          {/* Selection summary card */}
          <section className="omg-card p-5">
            <h3 className="omg-heading text-sm font-bold text-[#0B2F25]">
              {t('hub.pooja.review')}
            </h3>
            <dl className="mt-3 space-y-2.5 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="text-[#756E65]">{t('darshan.name')}</dt>
                <dd className="font-bold text-[#0B2F25]">{profile.name}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#756E65]">{t('darshan.pickDate')}</dt>
                <dd className="font-bold text-[#0B2F25]">
                  {date.toLocaleDateString(dateLocale, { day: 'numeric', month: 'short', year: 'numeric' })}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#756E65]">{t('darshan.slotTime')}</dt>
                <dd className="num font-bold text-[#0B2F25]">
                  {slot ? `${slot.startTime} – ${slot.endTime}` : '—'}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#756E65]">{t('darshan.devotees')}</dt>
                <dd className="num font-bold text-[#0B2F25]">{count}</dd>
              </div>
            </dl>
          </section>

          {/* Active QR token card */}
          <section className="rounded-[19px] bg-[#0B2F25] p-5 text-white shadow-sm">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F0BE60]">
                {t('hub.dash.activeToken')}
              </p>
              {activeToken && (
                <Badge tone="gold">{t(`darshan.status.${activeToken.status}`)}</Badge>
              )}
            </div>

            {activeToken ? (
              <div className="space-y-3">
                <div className="mx-auto w-fit rounded-xl bg-white p-3">
                  <QRCodeSVG value={activeToken.qrCode} size={124} level="M" />
                </div>
                <p className="text-center code text-base font-bold text-[#F0BE60]">
                  {activeToken.tokenNumber}
                </p>
                <dl className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-white/65">{t('darshan.slotTime')}</dt>
                    <dd className="num font-semibold text-white">{activeToken.slotTime}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-white/65">{t('darshan.devotees')}</dt>
                    <dd className="num font-semibold text-white">{activeToken.devotee.count}</dd>
                  </div>
                </dl>
                <p className="flex items-start gap-2 text-[11px] leading-relaxed text-white/75">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F0BE60]" aria-hidden />
                  {t('darshan.confirmedBody')}
                </p>
                <Link
                  to="/darshan/status"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#C48437] bg-[#C48437] px-4 py-2 text-xs font-bold text-white transition-colors hover:brightness-110"
                >
                  {t('darshan.viewStatus')}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </div>
            ) : (
              <div className="py-5 text-center">
                <Ticket className="mx-auto h-8 w-8 text-[#C48437]/70" aria-hidden />
                <p className="mt-2.5 text-xs text-white/75">{t('hub.dash.noTokenBody')}</p>
              </div>
            )}
          </section>

          {/* Live crowd + guidelines */}
          <section className="omg-card p-5">
            <div className="mb-3 flex items-center gap-2">
              <Users className="h-4 w-4 text-[#C48437]" aria-hidden />
              <h3 className="omg-heading text-sm font-bold text-[#0B2F25]">
                {t('hub.dash.atTemple')}
              </h3>
            </div>
            <CrowdMeter level={snapshot.overallDensity} />
            <p className="mt-3 flex items-center gap-1.5 text-xs text-[#756E65]">
              <Clock className="h-3.5 w-3.5 text-[#C48437]" aria-hidden />
              {t('hub.dash.wait', { minutes: snapshot.estimatedWaitMin })}
            </p>
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#FAF6F0] p-3 text-[11px] text-[#756E65]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0B2F25]" aria-hidden />
              <span>{t('darshan.confirmedBody')}</span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
