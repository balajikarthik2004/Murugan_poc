import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  CalendarDays,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  DoorOpen,
  Info,
  Send,
  Users,
} from 'lucide-react';
import { formatINR } from '@shared/index';
import { useClock, useDateFormat } from '@/hooks';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { Input, Textarea } from '@/components/ui';
import { HubBanner } from '@/components/account/HubBanner';
import {
  HOSUR_TIME_ZONE,
  MUHURTHAM_DAYS,
  MUHURTHAM_MONTHS,
  MUHURTHAM_SOURCE,
  hosurDateTime,
} from '@/lib/muhurtham';
import { cn } from '@/lib/cn';

const HALL = { seats: 400, rooms: 2, parking: 60, rate: 35000 };

export default function AccountMarriagePage() {
  const { t } = useTranslation();
  const { locale } = useDateFormat();
  const now = useClock();
  const profile = useDevoteeAuthStore((s) => s.profile)!;

  const [day, setDay] = useState('');
  const [start, setStart] = useState('');
  const [family, setFamily] = useState(profile.name);
  const [guests, setGuests] = useState('250');
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);

  const [monthIndex, setMonthIndex] = useState(() => {
    const first = Object.keys(MUHURTHAM_DAYS).find((date) =>
      MUHURTHAM_DAYS[date].some(([time]) => hosurDateTime(date, time) > now),
    );
    const initial = first?.slice(0, 7);
    return initial ? Math.max(0, MUHURTHAM_MONTHS.indexOf(initial)) : 0;
  });

  const month = MUHURTHAM_MONTHS[monthIndex];
  const monthStart = new Date(`${month}-01T00:00:00Z`);
  const leading = monthStart.getUTCDay();
  const monthDays = new Date(
    Date.UTC(monthStart.getUTCFullYear(), monthStart.getUTCMonth() + 1, 0),
  ).getUTCDate();

  const dateLabel = new Intl.DateTimeFormat(locale, {
    dateStyle: 'full',
    timeZone: HOSUR_TIME_ZONE,
  });
  const timeLabel = new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: HOSUR_TIME_ZONE,
  });
  const weekdays = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });

  const upcoming = (date: string) =>
    (MUHURTHAM_DAYS[date] ?? []).filter(([from]) => hosurDateTime(date, from) > now);
  const dayKeys = Array.from(
    { length: monthDays },
    (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`,
  );
  const windows = upcoming(day);
  const formatWindow = (date: string, [from, to]: readonly [string, string]) =>
    `${timeLabel.format(hosurDateTime(date, from))} – ${timeLabel.format(hosurDateTime(date, to))} IST`;

  const chosenWindow = day ? MUHURTHAM_DAYS[day]?.find(([from]) => from === start) : undefined;
  const chosenLabel =
    day && chosenWindow
      ? `${dateLabel.format(hosurDateTime(day))} · ${formatWindow(day, chosenWindow)}`
      : null;

  function changeMonth(offset: number) {
    setMonthIndex((i) => i + offset);
    setDay('');
    setStart('');
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!chosenLabel) {
      toast.error(t('hub.wed.pickFirst'));
      return;
    }
    try {
      localStorage.setItem(
        'amt.marriage-request-draft',
        JSON.stringify({ day, start, family, guests, note }),
      );
    } catch {
      /* Not fatal */
    }
    setSent(true);
    toast.success(t('hub.wed.sent'));
  }

  return (
    <div className="space-y-6">
      <HubBanner
        eyebrow={t('hub.wed.hall')}
        title={t('hub.wed.title')}
        subtitle={t('hub.wed.sub')}
        backTo="/account"
        backLabel={t('hub.nav.dashboard')}
      />

      <div className="omg-alert-card flex items-start gap-2.5 p-4 text-xs text-[#5C492B]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#C48437]" aria-hidden />
        <div>
          <p>{t('marriage.notice')}</p>
          <a
            className="mt-1 inline-block font-bold text-[#0B2F25] underline underline-offset-2"
            href={MUHURTHAM_SOURCE}
            target="_blank"
            rel="noreferrer"
          >
            {t('marriage.source')}
          </a>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        {/* ------------------------------------------ Muhurtham calendar */}
        <section className="omg-card p-5">
          <div className="mb-3 flex items-center gap-2.5">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-[#0B2F25] text-xs font-bold text-white">
              1
            </span>
            <h2 className="omg-heading text-base font-bold text-[#0B2F25]">
              {t('marriage.calendar')}
            </h2>
          </div>

          <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#E8E2D5] pb-3">
            <button
              type="button"
              disabled={monthIndex === 0}
              onClick={() => changeMonth(-1)}
              aria-label={t('marriage.previous')}
              className="grid h-9 w-9 place-items-center rounded-full border border-[#E8E2D5] bg-white text-[#0B2F25] hover:border-[#C48437] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden />
            </button>
            <p aria-live="polite" className="omg-heading text-sm font-bold text-[#0B2F25]">
              {monthStart.toLocaleDateString(locale, {
                month: 'long',
                year: 'numeric',
                timeZone: 'UTC',
              })}
            </p>
            <button
              type="button"
              disabled={monthIndex === MUHURTHAM_MONTHS.length - 1}
              onClick={() => changeMonth(1)}
              aria-label={t('marriage.next')}
              className="grid h-9 w-9 place-items-center rounded-full border border-[#E8E2D5] bg-white text-[#0B2F25] hover:border-[#C48437] disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center sm:gap-1.5">
            {Array.from({ length: 7 }, (_, i) => (
              <span key={i} className="pb-1 text-[11px] font-bold text-[#756E65]">
                {weekdays.format(new Date(Date.UTC(2026, 0, 4 + i)))}
              </span>
            ))}
            {Array.from({ length: leading }, (_, i) => (
              <span key={`pad-${i}`} aria-hidden />
            ))}
            {dayKeys.map((date, index) => {
              const open = upcoming(date).length > 0;
              const selected = day === date;
              if (!open) {
                return (
                  <span
                    key={date}
                    className={cn(
                      'grid min-h-[2.75rem] place-items-center rounded-xl text-sm',
                      MUHURTHAM_DAYS[date]
                        ? 'border border-[#C48437]/40 bg-[#FFF8EB] font-semibold text-[#756E65]'
                        : 'bg-[#FAF6F0]/70 text-[#756E65]',
                    )}
                  >
                    {index + 1}
                  </span>
                );
              }
              return (
                <button
                  key={date}
                  type="button"
                  aria-label={dateLabel.format(hosurDateTime(date))}
                  aria-pressed={selected}
                  onClick={() => {
                    setDay(date);
                    setStart('');
                    setSent(false);
                  }}
                  className={cn(
                    'flex min-h-[2.75rem] flex-col items-center justify-center gap-1 rounded-xl border text-sm font-bold transition-colors',
                    selected
                      ? 'border-[#0B2F25] bg-[#0B2F25] text-white'
                      : 'border-[#C48437] bg-[#FFF8EB] text-[#0B2F25] hover:bg-[#F3EBDD]',
                  )}
                >
                  {index + 1}
                  <span
                    className={cn(
                      'h-1.5 w-1.5 rounded-full',
                      selected ? 'bg-[#F0BE60]' : 'bg-[#C48437]',
                    )}
                    aria-hidden
                  />
                </button>
              );
            })}
          </div>

          <p className="mt-3 flex items-start gap-2 border-t border-[#E8E2D5] pt-3 text-xs text-[#756E65]">
            <span className="mt-0.5 h-3 w-3 shrink-0 rounded border border-[#C48437] bg-[#FFF8EB]" aria-hidden />
            {t('marriage.marked')}
          </p>

          {day && windows.length > 0 && (
            <fieldset className="mt-4">
              <legend className="mb-2 text-xs font-bold uppercase tracking-wider text-[#0B2F25]">
                {t('marriage.chooseTime')}
              </legend>
              <div className="space-y-2">
                {windows.map((window) => (
                  <label
                    key={window[0]}
                    className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-[#E8E2D5] px-3.5 py-2.5 text-sm transition-colors has-[:checked]:border-[#0B2F25] has-[:checked]:bg-[#FAF6F0]"
                  >
                    <input
                      type="radio"
                      name="muhurtham-window"
                      checked={start === window[0]}
                      onChange={() => {
                        setStart(window[0]);
                        setSent(false);
                      }}
                      className="accent-[#0B2F25]"
                    />
                    {formatWindow(day, window)}
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {!dayKeys.some((date) => upcoming(date).length > 0) && (
            <p className="mt-4 text-sm text-[#756E65]">{t('marriage.noDates')}</p>
          )}
        </section>

        {/* ------------------------------------------------ Hall + enquiry */}
        <div className="space-y-5">
          <section className="rounded-[19px] bg-[#0B2F25] p-5 text-white shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F0BE60]">
              {t('hub.wed.hall')}
            </p>
            <h2 className="omg-heading mt-1.5 text-lg font-bold text-white">
              {t('hub.wed.title')}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-white/75">{t('hub.wed.hallBody')}</p>

            <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-white/15 pt-4 text-center">
              {(
                [
                  [HALL.seats, 'hub.wed.seats', Users],
                  [HALL.rooms, 'hub.wed.rooms', DoorOpen],
                  [HALL.parking, 'hub.wed.parking', Car],
                ] as const
              ).map(([value, key, Icon]) => (
                <div key={key}>
                  <Icon className="mx-auto h-4 w-4 text-[#F0BE60]" aria-hidden />
                  <dt className="num mt-1.5 text-lg font-bold text-white">{value}</dt>
                  <dd className="text-[10px] text-white/65">{t(key)}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-4 rounded-xl bg-white/10 p-3.5">
              <p className="text-[10px] uppercase tracking-wider text-[#F0BE60]">
                {t('hub.wed.rate')}
              </p>
              <p className="num mt-0.5 text-xl font-bold text-white">{formatINR(HALL.rate)}</p>
              <p className="mt-0.5 text-[11px] text-white/70">{t('hub.wed.rateNote')}</p>
            </div>
          </section>

          <form onSubmit={submit} className="omg-card space-y-4 p-5">
            <div className="flex items-center gap-2.5">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#0B2F25] text-xs font-bold text-white">
                2
              </span>
              <h2 className="omg-heading text-base font-bold text-[#0B2F25]">
                {t('hub.wed.enquiry')}
              </h2>
            </div>

            <div
              className={cn(
                'flex items-start gap-2.5 rounded-xl p-3.5 text-xs',
                chosenLabel ? 'bg-emerald-50 text-emerald-800' : 'bg-[#FAF6F0] text-[#756E65]',
              )}
            >
              <CalendarDays className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <span>
                <span className="block text-[10px] font-bold uppercase tracking-wider opacity-75">
                  {t('hub.wed.chosenDate')}
                </span>
                <span className="mt-0.5 block font-semibold">
                  {chosenLabel ?? t('hub.wed.pickFirst')}
                </span>
              </span>
            </div>

            <Input
              label={t('hub.wed.enquiryName')}
              value={family}
              onChange={(e) => setFamily(e.target.value)}
              required
            />
            <Input
              label={t('hub.wed.enquiryGuests')}
              type="number"
              min={1}
              inputMode="numeric"
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
            />
            <Textarea
              label={t('hub.wed.enquiryNote')}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              hint={t('common.optional')}
            />

            {sent ? (
              <div className="flex items-start gap-2.5 rounded-xl bg-emerald-50 p-3.5 text-xs text-emerald-800">
                <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <span>
                  <strong className="block">{t('hub.wed.sent')}</strong>
                  <span className="mt-0.5 block">{t('hub.wed.sentBody')}</span>
                </span>
              </div>
            ) : (
              <button
                type="submit"
                disabled={!chosenLabel}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0B2F25] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#0B2F25]/25 transition-colors hover:bg-[#0D3B2E] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4 text-[#F0BE60]" aria-hidden />
                {t('hub.wed.enquiry')}
              </button>
            )}

            <p className="text-center text-[11px] leading-relaxed text-[#756E65]">
              {t('marriage.draftNote')}
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
