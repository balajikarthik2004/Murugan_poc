import { useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common';
import { Button, ButtonLink, Card } from '@/components/ui';
import { useClock, useDateFormat } from '@/hooks';
import { cn } from '@/lib/cn';
import { HOSUR_TIME_ZONE, MUHURTHAM_DAYS, MUHURTHAM_MONTHS, MUHURTHAM_SOURCE, hosurDateTime } from '@/lib/muhurtham';

const STORAGE_KEY = 'amt.marriage-request-draft';
type Selection = { day: string; start: string };

function readDraft(): Selection | null {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (typeof value?.day === 'string' && typeof value?.start === 'string'
      && Object.prototype.hasOwnProperty.call(MUHURTHAM_DAYS, value.day)
      && MUHURTHAM_DAYS[value.day].some(([start]) => start === value.start)) {
      return { day: value.day, start: value.start };
    }
  } catch {
    return null;
  }
  return null;
}

export default function MarriagePage() {
  const { t } = useTranslation();
  const { locale } = useDateFormat();
  const now = useClock();
  const [draft, setDraft] = useState(readDraft);
  const [day, setDay] = useState(() => draft?.day ?? '');
  const [start, setStart] = useState(() => draft?.start ?? '');
  const [monthIndex, setMonthIndex] = useState(() => {
    const first = Object.keys(MUHURTHAM_DAYS).find(date => MUHURTHAM_DAYS[date].some(([time]) => hosurDateTime(date, time) > now));
    const initialMonth = (draft?.day ?? first)?.slice(0, 7);
    return initialMonth ? MUHURTHAM_MONTHS.indexOf(initialMonth) : MUHURTHAM_MONTHS.length - 1;
  });
  const month = MUHURTHAM_MONTHS[monthIndex];
  const monthStart = new Date(`${month}-01T00:00:00Z`);
  const leadingDays = monthStart.getUTCDay();
  const monthDays = new Date(Date.UTC(monthStart.getUTCFullYear(), monthStart.getUTCMonth() + 1, 0)).getUTCDate();
  const dateLabel = new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: HOSUR_TIME_ZONE });
  const timeLabel = new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit', timeZone: HOSUR_TIME_ZONE });
  const weekdays = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
  const upcomingWindows = (date: string) => (MUHURTHAM_DAYS[date] ?? []).filter(([from]) => hosurDateTime(date, from) > now);
  const dayKeys = Array.from({ length: monthDays }, (_, index) => `${month}-${String(index + 1).padStart(2, '0')}`);
  const windows = upcomingWindows(day);
  const formatWindow = (date: string, [from, to]: readonly [string, string]) =>
    `${timeLabel.format(hosurDateTime(date, from))} – ${timeLabel.format(hosurDateTime(date, to))} IST`;

  const draftWindow = draft && MUHURTHAM_DAYS[draft.day].find(([from]) => from === draft.start);
  const draftDetails = draft && draftWindow && `${dateLabel.format(hosurDateTime(draft.day))} · ${formatWindow(draft.day, draftWindow)}`;

  function changeMonth(offset: number) {
    setMonthIndex(index => index + offset);
    setDay('');
    setStart('');
  }

  function saveDraft() {
    if (!upcomingWindows(day).some(([from]) => from === start && hosurDateTime(day, from) > new Date())) return;
    try {
      const selection = { day, start };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selection));
      setDraft(selection);
      toast.success(t('marriage.saved'));
    } catch {
      toast.error(t('marriage.storageError'));
    }
  }

  function removeDraft() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      setDraft(null);
    } catch {
      toast.error(t('marriage.storageError'));
    }
  }

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(`${t('marriage.draft')}: ${draftDetails}`);
      toast.success(t('marriage.copied'));
    } catch {
      toast.error(t('marriage.copyError'));
    }
  }

  return (
    <>
      <PageHeader title={t('marriage.title')} subtitle={t('marriage.subtitle')} />
      <div className="container-page space-y-5 py-6 sm:py-8">
        <div className="flex items-start gap-2.5 rounded-xl border border-line bg-ivory-hi p-4 text-sm text-ink-soft">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-temple-gold-700" aria-hidden />
          <div>
            <p>{t('marriage.notice')}</p>
            <a className="mt-1 inline-block font-medium text-temple-deep underline underline-offset-2" href={MUHURTHAM_SOURCE} target="_blank" rel="noreferrer">
              {t('marriage.source')}
            </a>
          </div>
        </div>
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <Card className="min-w-0 space-y-4 p-3.5 sm:p-5">
            <h2 className="text-xl font-semibold">{t('marriage.calendar')}</h2>
            <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
              <Button type="button" variant="outline" className="w-11 shrink-0 px-0" disabled={monthIndex === 0} onClick={() => changeMonth(-1)} aria-label={t('marriage.previous')}>
                <ChevronLeft size={18} aria-hidden />
              </Button>
              <p aria-live="polite" className="text-center text-sm font-semibold text-temple-deep sm:text-base">
                {monthStart.toLocaleDateString(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' })}
              </p>
              <Button type="button" variant="outline" className="w-11 shrink-0 px-0" disabled={monthIndex === MUHURTHAM_MONTHS.length - 1} onClick={() => changeMonth(1)} aria-label={t('marriage.next')}>
                <ChevronRight size={18} aria-hidden />
              </Button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center sm:gap-2">
              {Array.from({ length: 7 }, (_, index) => {
                const label = weekdays.format(new Date(Date.UTC(2026, 0, 4 + index)));
                return <span key={index} className="pb-1 text-[.66rem] font-medium text-ink-soft sm:text-xs">{label}</span>;
              })}
              {Array.from({ length: leadingDays }, (_, index) => <span key={`blank-${index}`} aria-hidden />)}
              {dayKeys.map((date, index) => {
                const active = upcomingWindows(date).length > 0;
                const selected = day === date;
                return active ? (
                  <button key={date} type="button" aria-label={dateLabel.format(hosurDateTime(date))} aria-pressed={selected}
                    onClick={() => { setDay(date); setStart(''); }}
                    className={cn(
                      'flex min-h-10 flex-col items-center justify-center gap-0.5 rounded-lg border text-sm font-bold sm:min-h-11',
                      selected
                        ? 'border-temple-deep bg-temple-deep text-white'
                        : 'border-temple-gold-600 bg-temple-gold-300 text-temple-deep hover:bg-temple-gold-400',
                    )}>
                    {index + 1}
                    <span className={cn('h-1 w-1 rounded-full', selected ? 'bg-temple-gold-300' : 'bg-temple-gold-700')} aria-hidden />
                  </button>
                ) : (
                  <span key={date} className={cn(
                    'grid min-h-10 place-items-center rounded-lg text-sm sm:min-h-11',
                    MUHURTHAM_DAYS[date]
                      ? 'border border-temple-gold-600 bg-temple-gold-100 font-semibold text-temple-deep'
                      : 'bg-ivory-lo/70 text-ink-soft',
                  )}>{index + 1}</span>
                );
              })}
            </div>
            <p className="flex items-start gap-2 text-sm text-ink-soft">
              <span className="mt-1 h-3 w-3 shrink-0 rounded border border-temple-gold-600 bg-temple-gold-300" aria-hidden />
              {t('marriage.marked')}
            </p>
            {!dayKeys.some(date => upcomingWindows(date).length > 0) && <p className="text-sm text-ink-soft">{t('marriage.noDates')}</p>}
          </Card>

          <div className="min-w-0 space-y-4">
            <Card className="space-y-4 p-4 sm:p-5">
              <h2 className="text-xl font-semibold">{t('marriage.selection')}</h2>
              <p aria-live="polite" className="flex items-start gap-2 text-sm text-ink-soft">
                <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-temple-gold-700" aria-hidden />
                {day ? dateLabel.format(hosurDateTime(day)) : t('marriage.chooseDate')}
              </p>
              {day && windows.length > 0 && (
                <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); saveDraft(); }}>
                  <fieldset className="space-y-2">
                    <legend className="mb-2 text-sm font-semibold text-temple-deep">{t('marriage.chooseTime')}</legend>
                    {windows.map(window => (
                      <label key={window[0]} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-line px-3 py-2 text-sm has-[:checked]:border-temple-gold-600 has-[:checked]:bg-temple-gold-100">
                        <input type="radio" name="muhurtham-time" checked={start === window[0]} onChange={() => setStart(window[0])} className="accent-temple-deep" />
                        {formatWindow(day, window)}
                      </label>
                    ))}
                  </fieldset>
                  <Button type="submit" disabled={!windows.some(([from]) => from === start)} className="h-auto min-h-11 whitespace-normal py-2">
                    {t('marriage.save')}
                  </Button>
                </form>
              )}
            </Card>
            {draftDetails && (
              <Card className="space-y-3 border-temple-gold/35 p-4 sm:p-5">
                <h2 className="text-lg font-semibold">{t('marriage.draft')}</h2>
                <p className="break-words text-sm font-semibold text-temple-deep">{draftDetails}</p>
                <p className="text-sm text-ink-soft">{t('marriage.draftNote')}</p>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={copyDraft} variant="outline" className="h-auto min-h-11 whitespace-normal py-2">{t('marriage.copy')}</Button>
                  <ButtonLink to="/contact" className="h-auto min-h-11 whitespace-normal py-2">{t('marriage.contact')}</ButtonLink>
                  <Button onClick={removeDraft} variant="ghost" className="h-auto min-h-11 whitespace-normal py-2">{t('marriage.clear')}</Button>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

