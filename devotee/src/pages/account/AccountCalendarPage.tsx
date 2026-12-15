import { EventSeva } from '@/components/temple/EventSeva';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CalendarDays, ChevronLeft, ChevronRight, Dot } from 'lucide-react';
import { EVENTS_BY_DATE, type TempleEvent } from '@shared/index';
import { getUpcomingEvents } from '@/lib/services';
import { useCountdown, useLocalisedField } from '@/hooks';
import { Badge } from '@/components/ui';
import { HubBanner } from '@/components/account/HubBanner';
import { dateLocale } from '@/i18n';
import { cn } from '@/lib/cn';

const TYPE_LABEL: Record<string, string> = {
  festival: 'events.filterFestival',
  'special-pooja': 'events.filterPooja',
  annadanam: 'events.filterAnnadanam',
  cultural: 'events.filterCultural',
  maintenance: 'events.filterMaintenance',
};

const DOT_TONE: Record<string, string> = {
  festival: 'bg-[#C48437]',
  'special-pooja': 'bg-[#B54B2D]',
  annadanam: 'bg-[#16834A]',
  cultural: 'bg-[#0B2F25]',
  maintenance: 'bg-[#756E65]',
};

function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function covers(event: TempleEvent, day: Date) {
  const start = new Date(event.date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(event.endDate ?? event.date);
  end.setHours(23, 59, 59, 999);
  return day >= start && day <= end;
}

function CountdownCard({ event }: { event: TempleEvent }) {
  const { t } = useTranslation();
  const localised = useLocalisedField();
  const cd = useCountdown(event.date);

  return (
    <div className="omg-alert-card flex items-center justify-between gap-4 p-4">
      <div className="min-w-0">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#C48437]">
          <CalendarDays className="h-3.5 w-3.5" aria-hidden />
          {t(TYPE_LABEL[event.type] ?? 'events.filterFestival')}
        </span>
        <h2 className="omg-heading mt-1 truncate text-base font-bold text-[#0B2F25]">
          {localised(event, 'name')}
        </h2>
        <p className="mt-0.5 text-xs text-[#756E65]">
          {event.date.toLocaleDateString(dateLocale, {
            weekday: 'short',
            day: 'numeric',
            month: 'long',
          })}
        </p>
        <div className="mt-3"><EventSeva event={event} /></div>
      </div>
      <div className="shrink-0 rounded-xl bg-white px-3.5 py-2 text-center shadow-xs">
        <span className="num block text-xl font-extrabold text-[#0B2F25]">{cd.days}</span>
        <span className="text-[10px] font-bold uppercase text-[#C48437]">{t('common.days')}</span>
      </div>
    </div>
  );
}

export default function AccountCalendarPage() {
  const { t } = useTranslation();
  const localised = useLocalisedField();
  const today = useMemo(() => {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    return day;
  }, []);

  const upcomingHighlights = useMemo(() => getUpcomingEvents(2), []);
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState<Date>(today);

  const monthDays = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
  const leading = new Date(cursor.getFullYear(), cursor.getMonth(), 1).getDay();

  const days = useMemo(
    () =>
      Array.from(
        { length: monthDays },
        (_, i) => new Date(cursor.getFullYear(), cursor.getMonth(), i + 1),
      ),
    [cursor, monthDays],
  );

  const eventsOn = (day: Date) => EVENTS_BY_DATE.filter((event) => covers(event, day));
  const selectedEvents = eventsOn(selected);
  const monthEvents = useMemo(
    () =>
      EVENTS_BY_DATE.filter(
        (event) =>
          event.date.getFullYear() === cursor.getFullYear() &&
          event.date.getMonth() === cursor.getMonth(),
      ),
    [cursor],
  );

  const weekdayFor = (index: number) =>
    new Date(Date.UTC(2026, 0, 4 + index)).toLocaleDateString(dateLocale, {
      weekday: 'short',
      timeZone: 'UTC',
    });

  function shift(offset: number) {
    setCursor((c) => new Date(c.getFullYear(), c.getMonth() + offset, 1));
  }

  return (
    <div className="space-y-6">
      <HubBanner
        eyebrow={t('hub.nav.calendar')}
        title={t('hub.cal.title')}
        subtitle={t('hub.cal.sub')}
        backTo="/account"
        backLabel={t('hub.nav.dashboard')}
        right={
          <Link
            to="/account/darshan"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0B2F25] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#0D3B2E]"
          >
            {t('hub.land.bookDarshan')}
          </Link>
        }
      />

      {upcomingHighlights.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {upcomingHighlights.map((evt) => (
            <CountdownCard key={evt.id} event={evt} />
          ))}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        {/* --------------------------------------------------- Month grid */}
        <section className="omg-card p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => shift(-1)}
              aria-label={t('hub.cal.prev')}
              className="grid h-9 w-9 place-items-center rounded-full border border-[#E8E2D5] bg-white text-[#0B2F25] hover:border-[#C48437]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden />
            </button>
            <p aria-live="polite" className="omg-heading text-base font-bold text-[#0B2F25]">
              {cursor.toLocaleDateString(dateLocale, { month: 'long', year: 'numeric' })}
            </p>
            <button
              type="button"
              onClick={() => shift(1)}
              aria-label={t('hub.cal.next')}
              className="grid h-9 w-9 place-items-center rounded-full border border-[#E8E2D5] bg-white text-[#0B2F25] hover:border-[#C48437]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center sm:gap-1.5">
            {Array.from({ length: 7 }, (_, i) => (
              <span key={i} className="pb-1 text-[11px] font-bold text-[#756E65]">
                {weekdayFor(i)}
              </span>
            ))}
            {Array.from({ length: leading }, (_, i) => (
              <span key={`pad-${i}`} aria-hidden />
            ))}
            {days.map((day) => {
              const dayEvents = eventsOn(day);
              const isToday = sameDay(day, today);
              const isSelected = sameDay(day, selected);
              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  onClick={() => setSelected(day)}
                  aria-pressed={isSelected}
                  className={cn(
                    'num relative flex min-h-[2.75rem] flex-col items-center justify-center gap-1 rounded-xl border text-sm font-semibold transition-colors sm:min-h-[3.2rem]',
                    isSelected
                      ? 'border-[#0B2F25] bg-[#0B2F25] text-white'
                      : isToday
                        ? 'border-[#C48437] bg-[#FFF8EB] text-[#0B2F25]'
                        : dayEvents.length
                          ? 'border-[#E8E2D5] bg-white text-[#0B2F25] hover:border-[#C48437]'
                          : 'border-transparent bg-[#FAF6F0]/70 text-[#756E65] hover:bg-[#FAF6F0]',
                  )}
                >
                  {day.getDate()}
                  {dayEvents.length > 0 && (
                    <span className="flex gap-0.5" aria-hidden>
                      {dayEvents.slice(0, 3).map((event) => (
                        <span
                          key={event.id}
                          className={cn(
                            'h-1.5 w-1.5 rounded-full',
                            isSelected ? 'bg-[#F0BE60]' : DOT_TONE[event.type],
                          )}
                        />
                      ))}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-[#E8E2D5] pt-3 text-[11px] text-[#756E65]">
            {(
              [
                ['festival', 'hub.cal.legendFestival'],
                ['special-pooja', 'hub.cal.legendPooja'],
                ['annadanam', 'hub.cal.legendOther'],
              ] as const
            ).map(([type, key]) => (
              <li key={type} className="flex items-center gap-1.5">
                <span className={cn('h-2 w-2 rounded-full', DOT_TONE[type])} aria-hidden />
                {t(key)}
              </li>
            ))}
          </ul>
        </section>

        {/* ----------------------------------------------------- Day panel */}
        <div className="space-y-5">
          <section className="omg-card p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C48437]">
              {sameDay(selected, today)
                ? t('hub.cal.today')
                : selected.toLocaleDateString(dateLocale, { weekday: 'long' })}
            </p>
            <h2 className="omg-heading mt-1 text-base font-bold text-[#0B2F25]">
              {selected.toLocaleDateString(dateLocale, {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </h2>

            {selectedEvents.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-[#E8E2D5] bg-[#FAF6F0]/60 px-4 py-7 text-center text-xs text-[#756E65]">
                {t('events.emptyCalendar')}
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {selectedEvents.map((event) => (
                  <li key={event.id} className="rounded-xl border border-[#E8E2D5] bg-[#FAF6F0] p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="omg-heading text-sm font-bold text-[#0B2F25]">
                        {localised(event, 'name')}
                      </p>
                      <Badge
                        tone={
                          event.expectedCrowd === 'extreme'
                            ? 'crimson'
                            : event.expectedCrowd === 'very-high'
                              ? 'saffron'
                              : event.expectedCrowd === 'high'
                                ? 'gold'
                                : 'green'
                        }
                      >
                        {t(
                          `events.crowd${event.expectedCrowd
                            .split('-')
                            .map((p) => p[0].toUpperCase() + p.slice(1))
                            .join('')}`,
                        )}
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#635D55]">
                      {localised(event, 'description')}
                    </p>
                    {event.specialTimings && (
                      <p className="mt-2 num text-[11px] font-semibold text-[#C48437]">
                        {t('events.specialTimings')}: {event.specialTimings.open} –{' '}
                        {event.specialTimings.close}
                        {event.specialTimings.evening && ` · ${event.specialTimings.evening.open} – ${event.specialTimings.evening.close}`}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="omg-card p-5">
            <h2 className="omg-heading mb-3 text-sm font-bold text-[#0B2F25]">
              {cursor.toLocaleDateString(dateLocale, { month: 'long' })}
            </h2>
            {monthEvents.length === 0 ? (
              <p className="text-xs text-[#756E65]">{t('hub.cal.nothing')}</p>
            ) : (
              <ul className="divide-y divide-[#E8E2D5]">
                {monthEvents.map((event) => (
                  <li key={event.id}>
                    <button
                      type="button"
                      onClick={() => setSelected(new Date(event.date))}
                      className="flex w-full items-center gap-3 py-2.5 text-start hover:bg-[#FAF6F0]/60"
                    >
                      <span className="grid w-10 shrink-0 text-center">
                        <span className="num text-base font-bold text-[#0B2F25]">
                          {event.date.getDate()}
                        </span>
                        <span className="text-[10px] uppercase text-[#756E65]">
                          {event.date.toLocaleDateString(dateLocale, { month: 'short' })}
                        </span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-bold text-[#0B2F25]">
                          {localised(event, 'name')}
                        </span>
                        <span className="flex items-center text-[11px] text-[#756E65]">
                          <Dot className={cn('h-3 w-3', DOT_TONE[event.type])} aria-hidden />
                          {t(TYPE_LABEL[event.type] ?? 'events.filterFestival')}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
