import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, BellRing, CalendarDays, Info } from 'lucide-react';
import type { EventType, TempleEvent } from '@shared/index';
import { daysBetween } from '@shared/index';
import { getUpcomingEvents } from '@/lib/services';
import { useLocalisedField } from '@/hooks';
import { Badge, Tab, TabList, TabPanel, Tabs } from '@/components/ui';
import { PageHeader } from '@/components/common';
import { EventArtwork, EventSeva } from '@/components/temple/EventSeva';
import { dateLocale } from '@/i18n';

const FILTERS: Array<{ id: 'all' | EventType; labelKey: string }> = [
  { id: 'all', labelKey: 'events.filterAll' },
  { id: 'festival', labelKey: 'events.filterFestival' },
  { id: 'special-pooja', labelKey: 'events.filterPooja' },
  { id: 'annadanam', labelKey: 'events.filterAnnadanam' },
  { id: 'cultural', labelKey: 'events.filterCultural' },
];

/** Event type to translation key. Explicit, so a new type fails loudly. */
const TYPE_LABEL_KEY: Record<TempleEvent['type'], string> = {
  festival: 'events.filterFestival',
  'special-pooja': 'events.filterPooja',
  annadanam: 'events.filterAnnadanam',
  cultural: 'events.filterCultural',
  maintenance: 'events.filterMaintenance',
};

export default function EventsPage() {
  const { t } = useTranslation();
  const [reminders, setReminders] = useState<Set<string>>(new Set());
  const events = useMemo(() => getUpcomingEvents(), []);

  function toggleReminder(id: string) {
    setReminders((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <>
      <PageHeader
        title={t('events.title')}
        subtitle={t('events.subtitle')}
        action={<Badge className="self-start sm:self-auto">{t('landing.demo')}</Badge>}
      />

      <div className="container-page py-6 sm:py-8">
        <p className="mb-5 flex items-start gap-2 rounded-xl border border-line bg-ivory-hi px-3.5 py-3 text-sm leading-relaxed text-ink-soft">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-temple-gold-700" aria-hidden />
          {t('events.calendarNote')}
        </p>
        <Tabs defaultValue="all">
          <TabList className="flex-wrap overflow-x-visible">
            {FILTERS.map((filter) => (
              <Tab key={filter.id} value={filter.id}>
                {t(filter.labelKey)}
              </Tab>
            ))}
          </TabList>

          {FILTERS.map((filter) => {
            const list = filter.id === 'all' ? events : events.filter(e => e.type === filter.id);
            return (
              <TabPanel key={filter.id} value={filter.id}>
                {list.length ? (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {list.map((event, index) => (
                      <EventCard
                        key={event.id}
                        event={event}
                        eager={index === 0}
                        hasReminder={reminders.has(event.id)}
                        onToggleReminder={() => toggleReminder(event.id)}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="rounded-xl border border-line bg-ivory-hi p-5 text-sm text-ink-soft">
                    {t('events.emptyCalendar')}
                  </p>
                )}
              </TabPanel>
            );
          })}
        </Tabs>
      </div>

    </>
  );
}

/* ---------------------------------------------------------------- Pieces */

const TYPE_TONE: Record<EventType, 'gold' | 'saffron' | 'green' | 'crimson' | 'neutral'> = {
  festival: 'crimson',
  'special-pooja': 'gold',
  annadanam: 'green',
  cultural: 'saffron',
  maintenance: 'neutral',
};

function EventCard({
  event,
  eager,
  hasReminder,
  onToggleReminder,
}: {
  event: TempleEvent;
  eager: boolean;
  hasReminder: boolean;
  onToggleReminder: () => void;
}) {
  const { t } = useTranslation();
  const localised = useLocalisedField();
  const days = daysBetween(new Date(), event.date);
  const isLive = days <= 0 && (event.endDate ?? event.date) >= new Date();

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-ivory-hi shadow-card transition-shadow hover:shadow-lift">
      <div className="relative aspect-video overflow-hidden border-b border-line bg-temple-deep">
        <EventArtwork key={event.imageUrl} url={event.imageUrl} eager={eager} />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/35 to-transparent" aria-hidden />
        <div className="absolute left-3 top-3 max-w-[70%]">
          <Badge tone={TYPE_TONE[event.type]} className="whitespace-normal bg-ivory-hi shadow-sm">
            {t(TYPE_LABEL_KEY[event.type])}
          </Badge>
        </div>
        <button
          type="button"
          onClick={onToggleReminder}
          aria-pressed={hasReminder}
          aria-label={t('events.notifyMe')}
          className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-ivory-hi text-temple-deep shadow-sm transition-colors hover:bg-white"
        >
          {hasReminder ? (
            <BellRing className="h-4 w-4 text-temple-saffron" aria-hidden />
          ) : (
            <Bell className="h-4 w-4" aria-hidden />
          )}
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-temple-deep [overflow-wrap:anywhere] [text-wrap:wrap]">{localised(event, 'name')}</h2>
          <time dateTime={event.date.toISOString()} className="mt-1.5 flex items-start gap-2 text-sm text-ink-soft">
            <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-temple-gold-700" aria-hidden />
            {event.date.toLocaleDateString(dateLocale, {
              weekday: 'short',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
              hour: 'numeric', minute: '2-digit', hour12: true,
            })}
          </time>
        </div>

        <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-slate">
          {localised(event, 'description')}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2">
          {isLive ? (
            <Badge tone="crimson">{t('events.happeningNow')}</Badge>
          ) : (
            <span className="text-xs font-semibold text-temple-gold-700">
              {t('events.startsInDays', { count: days })}
            </span>
          )}
          <EventSeva event={event} />
        </div>
      </div>
    </article>
  );
}
