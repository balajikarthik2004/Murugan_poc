import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  ArrowRight,
  CalendarHeart,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { NAKSHATRAMS, POOJA_BOOKING_OPTIONS, formatINR, type SevaBooking, type SevaDefinition } from '@shared/index';
import { bookSeva } from '@/lib/services';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { useBookingStore } from '@/store/bookingStore';
import { useClock, useDateFormat, useLocalisedField } from '@/hooks';
import { Badge, Input, Select } from '@/components/ui';
import { HubBanner } from '@/components/account/HubBanner';
import { sevaImageFor } from '@/components/temple/sevaImages';
import {
  HOSUR_TIME_ZONE,
  MUHURTHAM_DAYS,
  MUHURTHAM_MONTHS,
  hosurDateTime,
} from '@/lib/muhurtham';
import { dateLocale } from '@/i18n';
import { cn } from '@/lib/cn';

const TIME_SLOTS = ['06:00', '07:30', '09:00', '11:00', '17:00', '18:30', '19:30'];

type SevaTab = 'all' | 'daily' | 'special' | 'marriage';

function todayISO(offset = 1) {
  const day = new Date();
  day.setDate(day.getDate() + offset);
  return day.toISOString().slice(0, 10);
}

interface MarriageSlotReceipt {
  ref: string;
  dateLabel: string;
  slotLabel: string;
  devoteeName: string;
  phone: string;
}

export default function AccountPoojaPage() {
  const { t } = useTranslation();
  const { locale } = useDateFormat();
  const now = useClock();
  const profile = useDevoteeAuthStore((s) => s.profile)!;
  const setSeva = useBookingStore((s) => s.setSeva);
  const localised = useLocalisedField();

  const [tab, setTab] = useState<SevaTab>('all');
  const [chosen, setChosen] = useState<SevaDefinition | null>(null);
  const [name, setName] = useState(profile.name);
  const [gothram, setGothram] = useState(profile.gothram ?? '');
  const [nakshatram, setNakshatram] = useState(profile.nakshatram ?? '');
  const [date, setDate] = useState(todayISO);
  const [time, setTime] = useState(TIME_SLOTS[0]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<SevaBooking | null>(null);

  /* ---------------------------------------- Marriage slot booking state */
  const [mMonthIndex, setMMonthIndex] = useState(() => {
    const first = Object.keys(MUHURTHAM_DAYS).find((d) =>
      MUHURTHAM_DAYS[d].some(([tm]) => hosurDateTime(d, tm) > now),
    );
    const initial = first?.slice(0, 7);
    return initial ? Math.max(0, MUHURTHAM_MONTHS.indexOf(initial)) : 0;
  });
  const [mDay, setMDay] = useState('');
  const [mStart, setMStart] = useState('');
  const [mDevotee, setMDevotee] = useState(profile.name);
  const [mPhone, setMPhone] = useState(profile.phone);
  const [mReceipt, setMReceipt] = useState<MarriageSlotReceipt | null>(null);

  const visibleSevas = useMemo(() => {
    if (tab === 'daily') return POOJA_BOOKING_OPTIONS.filter((s) => s.amount <= 500);
    if (tab === 'special') return POOJA_BOOKING_OPTIONS.filter((s) => s.amount > 500);
    return POOJA_BOOKING_OPTIONS;
  }, [tab]);

  const month = MUHURTHAM_MONTHS[mMonthIndex];
  const monthStart = new Date(`${month}-01T00:00:00Z`);
  const leading = monthStart.getUTCDay();
  const monthDays = new Date(
    Date.UTC(monthStart.getUTCFullYear(), monthStart.getUTCMonth() + 1, 0),
  ).getUTCDate();
  const dayKeys = Array.from(
    { length: monthDays },
    (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`,
  );

  const dateLabelFmt = new Intl.DateTimeFormat(locale, {
    dateStyle: 'full',
    timeZone: HOSUR_TIME_ZONE,
  });
  const timeLabelFmt = new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: HOSUR_TIME_ZONE,
  });
  const weekdaysFmt = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });

  const upcomingWindows = (d: string) =>
    (MUHURTHAM_DAYS[d] ?? []).filter(([from]) => hosurDateTime(d, from) > now);
  const mWindows = upcomingWindows(mDay);
  const formatWindow = (d: string, [from, to]: readonly [string, string]) =>
    `${timeLabelFmt.format(hosurDateTime(d, from))} – ${timeLabelFmt.format(hosurDateTime(d, to))} IST`;
  const chosenWindow = mDay ? MUHURTHAM_DAYS[mDay]?.find(([from]) => from === mStart) : undefined;

  async function confirm(event: React.FormEvent) {
    event.preventDefault();
    if (!chosen) return;
    setBusy(true);
    try {
      const booking = await bookSeva({
        seva: chosen,
        name,
        phone: profile.phone,
        gothram: gothram || undefined,
        nakshatram: nakshatram || undefined,
        date: new Date(`${date}T00:00:00`),
        timeSlot: time,
      });
      setSeva(booking);
      setDone(booking);
      toast.success(t('hub.pooja.booked'));
    } catch {
      toast.error(t('offering.failed'));
    } finally {
      setBusy(false);
    }
  }

  function confirmMarriageSlot(event: React.FormEvent) {
    event.preventDefault();
    if (!mDay || !chosenWindow) {
      toast.error(t('hub.wed.pickFirst'));
      return;
    }
    const serial = String(Math.floor(Math.random() * 9000) + 1000);
    setMReceipt({
      ref: `AMT-MAR-${mDay.replace(/-/g, '').slice(2)}-${serial}`,
      dateLabel: dateLabelFmt.format(hosurDateTime(mDay)),
      slotLabel: formatWindow(mDay, chosenWindow),
      devoteeName: mDevotee.trim() || profile.name,
      phone: mPhone.trim() || profile.phone,
    });
    toast.success('Marriage slot booked');
  }

  if (done) {
    return (
      <div className="space-y-6">
        <HubBanner
          eyebrow={t('hub.nav.pooja')}
          title={t('hub.pooja.booked')}
          subtitle={t('hub.pooja.bookedBody')}
          backTo="/account"
          backLabel={t('hub.nav.dashboard')}
        />
        <div className="mx-auto max-w-xl">
          <div className="omg-card p-6 text-center sm:p-8">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
              <Check className="h-6 w-6" aria-hidden />
            </span>
            <h2 className="omg-heading mt-4 text-xl font-bold text-[#0B2F25]">
              {t('hub.pooja.booked')}
            </h2>
            <p className="mt-2 text-sm text-[#756E65]">{t('hub.pooja.bookedBody')}</p>

            <dl className="mt-6 space-y-2.5 rounded-2xl bg-[#FAF6F0] p-4 text-start text-sm">
              <Row label={t('hub.pooja.chosen')} value={done.sevaType} />
              <Row
                label={t('hub.pooja.when')}
                value={`${done.date.toLocaleDateString(dateLocale, { day: 'numeric', month: 'long' })} · ${done.timeSlot}`}
              />
              <Row label={t('seva.receipt')} value={done.receiptNumber} mono />
              <Row label={t('offering.total')} value={formatINR(done.amount)} />
            </dl>

            <p className="mt-4 text-xs text-[#756E65]">{t('offering.sevaComplete')}</p>

            <button
              type="button"
              onClick={() => {
                setDone(null);
                setChosen(null);
              }}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#E8E2D5] bg-white px-5 py-2.5 text-sm font-semibold text-[#0B2F25] hover:border-[#C48437]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden />
              {t('hub.pooja.another')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <HubBanner
        eyebrow={t('hub.nav.pooja')}
        title={t('hub.pooja.title')}
        subtitle={t('hub.pooja.sub')}
        backTo="/account"
        backLabel={t('hub.nav.dashboard')}
      >
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: t('hub.store.all') },
              { id: 'daily', label: t('seva.title') },
              { id: 'special', label: t('landing.specialWorship') },
              { id: 'marriage', label: 'Marriage Slot Booking' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                'rounded-full px-4 py-1.5 text-xs font-semibold transition-colors',
                tab === item.id
                  ? 'bg-[#0B2F25] text-white shadow-xs'
                  : 'border border-[#E8E2D5] bg-white text-[#756E65] hover:border-[#C48437] hover:text-[#0B2F25]',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </HubBanner>

      {/* --------------------------------------------------- Pooja Booking Grid */}
      {tab !== 'marriage' && (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          {/* Pooja catalogue */}
          <section className="omg-card p-5" aria-labelledby="pooja-pick">
            <h2 id="pooja-pick" className="omg-heading mb-4 text-base font-bold text-[#0B2F25]">
              {t('hub.pooja.pick')}
            </h2>
            <ul className="grid gap-3.5 sm:grid-cols-2">
              {visibleSevas.map((seva) => {
                const selected = chosen?.id === seva.id;
                return (
                  <li key={seva.id}>
                    <button
                      type="button"
                      onClick={() => setChosen(seva)}
                      aria-pressed={selected}
                      className={cn(
                        'group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border text-start transition-all',
                        selected
                          ? 'border-[#0B2F25] bg-[#FAF6F0] ring-2 ring-[#0B2F25]/80 shadow-md'
                          : 'border-[#E8E2D5] bg-white hover:-translate-y-0.5 hover:border-[#C48437] hover:shadow-md',
                      )}
                    >
                      <div className="relative aspect-video w-full overflow-hidden bg-[#0B2F25]">
                        <img
                          src={sevaImageFor(seva.id)}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                        />
                        <div
                          aria-hidden
                          className="absolute inset-0 bg-gradient-to-t from-[#0B2F25]/65 via-transparent to-black/20"
                        />
                        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 num text-xs font-extrabold text-[#0B2F25] shadow-sm backdrop-blur-sm">
                          <Flame className="h-3 w-3 text-[#C48437]" aria-hidden />
                          {formatINR(seva.amount)}
                        </span>
                        {selected && (
                          <span className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-[#C48437] text-white shadow-sm">
                            <Check className="h-3.5 w-3.5" aria-hidden />
                          </span>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col p-4">
                        <span className="omg-heading text-sm font-bold text-[#0B2F25]">
                          {localised(seva, 'name')}
                        </span>
                        <span className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#756E65]">
                          {localised(seva, 'description')}
                        </span>
                        {seva.durationMin > 0 && (
                          <span className="mt-auto inline-flex items-center gap-1 pt-3 text-[11px] text-[#756E65]">
                            <Clock className="h-3 w-3 text-[#C48437]" aria-hidden />
                            {t('hub.pooja.duration', { count: seva.durationMin })}
                          </span>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Sticky rail form */}
          <div className="space-y-5">
            <form onSubmit={confirm} className="omg-card sticky top-6 space-y-4 p-5">
              <h2 className="omg-heading text-base font-bold text-[#0B2F25]">
                {t('hub.pooja.details')}
              </h2>

              {chosen ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E8E2D5] bg-[#FAF6F0] p-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={sevaImageFor(chosen.id)}
                      alt=""
                      decoding="async"
                      className="h-11 w-16 shrink-0 rounded-lg object-cover ring-1 ring-[#E8E2D5]"
                    />
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#C48437]">
                        {t('hub.pooja.chosen')}
                      </p>
                      <p className="omg-heading mt-0.5 truncate text-sm font-bold text-[#0B2F25]">
                        {localised(chosen, 'name')}
                      </p>
                    </div>
                  </div>
                  <Badge tone="gold">{formatINR(chosen.amount)}</Badge>
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-[#E8E2D5] bg-[#FAF6F0]/60 px-4 py-6 text-center text-xs text-[#756E65]">
                  {t('hub.pooja.pick')}
                </p>
              )}

              <Input
                label={t('darshan.name')}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label={t('seva.selectDate')}
                  type="date"
                  value={date}
                  min={todayISO(0)}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
                <Select
                  label={t('seva.selectTime')}
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label={t('seva.gothram')}
                  value={gothram}
                  onChange={(e) => setGothram(e.target.value)}
                  hint={t('common.optional')}
                />
                <Select
                  label={t('seva.nakshatram')}
                  value={nakshatram}
                  onChange={(e) => setNakshatram(e.target.value)}
                >
                  <option value="">{t('seva.selectNakshatram')}</option>
                  {NAKSHATRAMS.map((star) => (
                    <option key={star} value={star}>
                      {star}
                    </option>
                  ))}
                </Select>
              </div>

              <button
                type="submit"
                disabled={!chosen || busy}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0B2F25] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#0B2F25]/25 transition-colors hover:bg-[#0D3B2E] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy ? t('offering.offering') : t('hub.pooja.confirm')}
                <ArrowRight className="h-4 w-4 text-[#F0BE60]" aria-hidden />
              </button>

              <div className="flex items-start gap-2 rounded-xl bg-[#FAF6F0] p-3 text-[11px] text-[#756E65]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0B2F25]" aria-hidden />
                <span>{t('offering.sevaNotice')}</span>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --------------------------------------- Marriage Slot Booking Section */}
      <section
        id="marriage-slot"
        aria-labelledby="marriage-slot-title"
        className="omg-card overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6DECB] bg-gradient-to-r from-[#FFFDF8] via-[#FBF4E5] to-[#F3E4C6] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#0B2F25] text-[#F0BE60]">
              <CalendarHeart className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <h2 id="marriage-slot-title" className="omg-heading text-base font-bold text-[#0B2F25]">
                Marriage Slot Booking
              </h2>
              <p className="text-xs text-[#6B645B]">
                Select an auspicious Muhurtham date and time slot for temple marriage booking.
              </p>
            </div>
          </div>
          <span className="rounded-full border border-[#D99628]/40 bg-white px-3 py-1 text-[11px] font-bold text-[#C48437]">
            Auspicious Muhurtham Slots
          </span>
        </div>

        <div className="p-5">
          {mReceipt ? (
            <div className="mx-auto max-w-lg rounded-2xl border border-[#E6DECB] bg-[#FAF6F0]/70 p-6 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
                <Check className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="omg-heading mt-3 text-lg font-bold text-[#0B2F25]">
                Marriage Slot Confirmed
              </h3>
              <p className="mt-1 text-xs text-[#6B645B]">
                Present this booking reference at the temple office during your selected slot.
              </p>
              <dl className="mt-5 space-y-2 rounded-xl border border-[#E6DECB] bg-white p-4 text-start text-xs">
                <Row label="Reference" value={mReceipt.ref} mono />
                <Row label="Date" value={mReceipt.dateLabel} />
                <Row label="Muhurtham Slot" value={mReceipt.slotLabel} />
                <Row label={t('darshan.name')} value={mReceipt.devoteeName} />
              </dl>
              <button
                type="button"
                onClick={() => {
                  setMReceipt(null);
                  setMStart('');
                }}
                className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#E6DECB] bg-white px-4 py-2 text-xs font-semibold text-[#0B2F25] hover:border-[#C48437]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                Book another marriage slot
              </button>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
              {/* Step 1: Muhurtham Calendar */}
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0B2F25]">
                    1. {t('marriage.calendar')}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={mMonthIndex === 0}
                      onClick={() => {
                        setMMonthIndex((i) => i - 1);
                        setMDay('');
                        setMStart('');
                      }}
                      aria-label={t('common.previous')}
                      className="grid h-7 w-7 place-items-center rounded-full border border-[#E6DECB] bg-white text-[#0B2F25] disabled:opacity-35"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden />
                    </button>
                    <span className="min-w-[110px] text-center text-xs font-bold text-[#0B2F25]">
                      {new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(monthStart)}
                    </span>
                    <button
                      type="button"
                      disabled={mMonthIndex === MUHURTHAM_MONTHS.length - 1}
                      onClick={() => {
                        setMMonthIndex((i) => i + 1);
                        setMDay('');
                        setMStart('');
                      }}
                      aria-label={t('common.next')}
                      className="grid h-7 w-7 place-items-center rounded-full border border-[#E6DECB] bg-white text-[#0B2F25] disabled:opacity-35"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase text-[#6B645B]">
                  {Array.from({ length: 7 }, (_, i) => (
                    <span key={i} className="py-1">
                      {weekdaysFmt.format(new Date(Date.UTC(2024, 0, 7 + i)))}
                    </span>
                  ))}
                </div>
                <div className="mt-1 grid grid-cols-7 gap-1.5">
                  {Array.from({ length: leading }, (_, i) => (
                    <span key={`lead-${i}`} />
                  ))}
                  {dayKeys.map((key, idx) => {
                    const hasSlot = upcomingWindows(key).length > 0;
                    const active = mDay === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        disabled={!hasSlot}
                        onClick={() => {
                          setMDay(key);
                          setMStart('');
                        }}
                        className={cn(
                          'grid h-9 place-items-center rounded-xl num text-xs font-semibold transition-all',
                          active
                            ? 'bg-[#0B2F25] font-bold text-white shadow-sm'
                            : hasSlot
                              ? 'border border-[#D99628]/50 bg-[#FFF8EB] text-[#0B2F25] hover:border-[#C48437]'
                              : 'text-[#8E877E]/45',
                        )}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2 & 3: Time Slot + Confirm */}
              <form onSubmit={confirmMarriageSlot} className="space-y-4 rounded-2xl border border-[#E6DECB] bg-[#FAF6F0]/60 p-4">
                <div>
                  <p className="text-xs font-bold text-[#0B2F25]">2. Choose Muhurtham Slot</p>
                  {!mDay ? (
                    <p className="mt-2 rounded-xl border border-dashed border-[#DFCFAF] bg-white px-3 py-4 text-center text-xs text-[#6B645B]">
                      Select a highlighted Muhurtham date on the calendar.
                    </p>
                  ) : mWindows.length === 0 ? (
                    <p className="mt-2 text-xs text-[#6B645B]">{t('hub.wed.noWindows')}</p>
                  ) : (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {mWindows.map((win) => {
                        const from = win[0];
                        const active = mStart === from;
                        return (
                          <button
                            key={from}
                            type="button"
                            onClick={() => setMStart(from)}
                            className={cn(
                              'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all',
                              active
                                ? 'border-[#0B2F25] bg-[#0B2F25] text-white'
                                : 'border-[#E6DECB] bg-white text-[#0B2F25] hover:border-[#C48437]',
                            )}
                          >
                            {formatWindow(mDay, win)}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    label={t('darshan.name')}
                    value={mDevotee}
                    onChange={(e) => setMDevotee(e.target.value)}
                    required
                  />
                  <Input
                    label={t('darshan.phone')}
                    value={mPhone}
                    onChange={(e) => setMPhone(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={!mDay || !chosenWindow}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D99628] to-[#C48437] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-[#C48437]/25 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Confirm Marriage Slot
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
              </form>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-[#756E65]">{label}</dt>
      <dd className={cn('num text-end font-semibold text-[#0B2F25]', mono && 'code text-xs')}>
        {value}
      </dd>
    </div>
  );
}
