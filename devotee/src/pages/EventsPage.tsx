import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Bell, BellRing, CalendarDays, Clock, Users } from 'lucide-react';
import type { EventType, TempleEvent } from '@shared/index';
import { daysBetween } from '@shared/index';
import { getUpcomingEvents } from '@/lib/services';
import { useCountdown, useLocalisedField } from '@/hooks';
import { Badge, Button, Modal, Tab, TabList, TabPanel, Tabs } from '@/components/ui';
import { GopuramIcon, PageHeader } from '@/components/common';
import { cn } from '@/lib/cn';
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
  const [selected, setSelected] = useState<TempleEvent | null>(null);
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
      <PageHeader title={t('events.title')} subtitle={t('events.subtitle')} action={<Badge>{t('landing.demo')}</Badge>} />

      <div className="container-page py-8">
        <p className="mb-4 text-sm text-ink-soft">{t('landing.programme')} · {t('landing.confirm')}</p>
        <Tabs defaultValue="all">
          <TabList>
            {FILTERS.map((filter) => (
              <Tab key={filter.id} value={filter.id}>
                {t(filter.labelKey)}
              </Tab>
            ))}
          </TabList>

          {FILTERS.map((filter) => {
            const list =
              filter.id === 'all' ? events : events.filter((e) => e.type === filter.id);
            return (
              <TabPanel key={filter.id} value={filter.id}>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((event, index) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      index={index}
                      hasReminder={reminders.has(event.id)}
                      onToggleReminder={() => toggleReminder(event.id)}
                      onOpen={() => setSelected(event)}
                    />
                  ))}
                </div>
              </TabPanel>
            );
          })}
        </Tabs>
      </div>

      <EventModal
        event={selected}
        onClose={() => setSelected(null)}
        hasReminder={selected ? reminders.has(selected.id) : false}
        onToggleReminder={() => selected && toggleReminder(selected.id)}
      />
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
  index,
  hasReminder,
  onToggleReminder,
  onOpen,
}: {
  event: TempleEvent;
  index: number;
  hasReminder: boolean;
  onToggleReminder: () => void;
  onOpen: () => void;
}) {
  const { t } = useTranslation();
  const localised = useLocalisedField();
  const days = daysBetween(new Date(), event.date);
  const isLive = days <= 0 && (event.endDate ?? event.date) >= new Date();

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ delay: Math.min(index * 0.05, 0.25) }}
      className="card flex flex-col overflow-hidden p-0"
    >
      {/* Image placeholder — swap for event.imageUrl when photography arrives */}
      <div
        className={cn(
          'relative grid h-32 place-items-center',
          event.type === 'festival'
            ? 'bg-[linear-gradient(135deg,#0B3026,#D99628)]'
            : event.type === 'annadanam'
              ? 'bg-[linear-gradient(135deg,#1A5A49,#16834A)]'
              : 'bg-[linear-gradient(135deg,#B87A1C,#D99628)]',
        )}
      >
        <GopuramIcon className="h-14 w-14 text-ivory/35" />
        <div className="absolute left-3 top-3">
          <Badge tone={TYPE_TONE[event.type]} className="bg-white/90">
            {t(TYPE_LABEL_KEY[event.type])}
          </Badge>
        </div>
        <button
          type="button"
          onClick={onToggleReminder}
          aria-pressed={hasReminder}
          aria-label={t('events.notifyMe')}
          className="absolute right-3 top-3 rounded-full bg-white/90 p-2 text-maroon transition-colors hover:bg-white"
        >
          {hasReminder ? (
            <BellRing className="h-4 w-4 text-temple-saffron" aria-hidden />
          ) : (
            <Bell className="h-4 w-4" aria-hidden />
          )}
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h2 className="font-display text-lg text-maroon">{localised(event, 'name')}</h2>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden />
            {event.date.toLocaleDateString(dateLocale, {
              weekday: 'short',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </p>
        </div>

        <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-slate">
          {localised(event, 'description')}
        </p>

        <div className="flex items-center justify-between gap-2">
          {isLive ? (
            <Badge tone="crimson">{t('events.happeningNow')}</Badge>
          ) : (
            <span className="text-xs font-semibold text-temple-saffron">
              {t('events.countdownTo')} {days} {t('common.days')}
            </span>
          )}
          <Button size="sm" variant="ghost" onClick={onOpen}>
            {t('common.viewDetails')}
          </Button>
        </div>
      </div>
    </motion.article>
  );
}

function EventModal({
  event,
  onClose,
  hasReminder,
  onToggleReminder,
}: {
  event: TempleEvent | null;
  onClose: () => void;
  hasReminder: boolean;
  onToggleReminder: () => void;
}) {
  const { t } = useTranslation();
  const localised = useLocalisedField();
  if (!event) return null;

  return (
    <Modal open onClose={onClose} title={localised(event, 'name')} closeLabel={t('common.close')}>
      <div className="space-y-4">
        <EventCountdown target={event.date} />

        <p className="text-sm leading-relaxed text-charcoal">{localised(event, 'description')}</p>

        <dl className="grid grid-cols-2 gap-3">
          <Detail
            label={t('events.expectedCrowd')}
            value={t(`events.crowd${crowdKey(event.expectedCrowd)}`)}
          />
          {event.specialTimings && (
            <Detail
              label={t('events.specialTimings')}
              value={`${event.specialTimings.open} – ${event.specialTimings.close}`}
              icon={<Clock className="h-3.5 w-3.5" />}
            />
          )}
          {typeof event.volunteersNeeded === 'number' && (
            <Detail
              label={t('events.volunteers')}
              value={`${event.volunteersAssigned ?? 0} / ${event.volunteersNeeded}`}
              icon={<Users className="h-3.5 w-3.5" />}
            />
          )}
        </dl>

        <Button
          fullWidth
          variant={hasReminder ? 'outline' : 'primary'}
          leftIcon={hasReminder ? <BellRing className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
          onClick={onToggleReminder}
        >
          {hasReminder ? t('events.notifyOn') : t('events.notifyMe')}
        </Button>
      </div>
    </Modal>
  );
}

function EventCountdown({ target }: { target: Date }) {
  const { t } = useTranslation();
  const { days, hours, minutes, isPast } = useCountdown(target);

  if (isPast) return <Badge tone="crimson">{t('events.happeningNow')}</Badge>;

  return (
    <div className="flex gap-2">
      {[
        { value: days, label: t('common.days') },
        { value: hours, label: t('common.hours') },
        { value: minutes, label: t('common.minutes') },
      ].map((unit) => (
        <div
          key={unit.label}
          className="flex flex-1 flex-col items-center rounded-lg bg-maroon-gradient py-2.5 text-ivory"
        >
          <span className="font-display text-xl text-temple-gold">
            {String(unit.value).padStart(2, '0')}
          </span>
          <span className="text-[0.65rem] uppercase tracking-wide text-ivory/60">{unit.label}</span>
        </div>
      ))}
    </div>
  );
}

function Detail({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="rounded-lg bg-white p-3">
      <dt className="flex items-center gap-1 text-xs text-slate">
        {icon}
        {label}
      </dt>
      <dd className="text-sm font-semibold text-maroon">{value}</dd>
    </div>
  );
}



function crowdKey(crowd: string): string {
  return {
    normal: 'Normal',
    high: 'High',
    'very-high': 'VeryHigh',
    extreme: 'Extreme',
  }[crowd] ?? 'Normal';
}
