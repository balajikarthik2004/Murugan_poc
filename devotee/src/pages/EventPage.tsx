import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, CalendarDays, Check, Clock, Flame, HandHeart, Users } from 'lucide-react';
import { EVENTS_BY_DATE, to12Hour } from '@shared/index';
import { EventArtwork } from '@/components/temple/EventSeva';
import { ThaipusamNotice } from '@/components/temple/ThaipusamNotice';
import { useLocalisedField } from '@/hooks';
import { dateLocale } from '@/i18n';
import { cn } from '@/lib/cn';
import { SevaForm } from './SevaPage';
import { DonateForm } from './DonatePage';

const crowdLabels = {
  normal: 'events.crowdNormal',
  high: 'events.crowdHigh',
  'very-high': 'events.crowdVeryHigh',
  extreme: 'events.crowdExtreme',
};

const actions = [
  { id: 'seva', title: 'events.book', hint: 'events.sevaHint', Icon: Flame },
  { id: 'donate', title: 'events.give', hint: 'events.giveHint', Icon: HandHeart },
] as const;

export default function EventPage() {
  const { eventId } = useParams();
  const { t } = useTranslation();
  const localised = useLocalisedField();
  const [action, setAction] = useState<'seva' | 'donate'>('seva');
  const event = EVENTS_BY_DATE.find(item => item.id === eventId);
  const calendar = (
    <Link to="/events" className="inline-flex items-center gap-2 text-sm font-semibold text-temple-deep hover:underline">
      <ArrowLeft size={16} aria-hidden />{t('landing.upcomingEvents.calendar')}
    </Link>
  );
  if (!event) return <div className="container-page space-y-4 py-8">{calendar}<p>{t('events.unavailable')}</p></div>;

  const offers = event.type !== 'cultural' && event.type !== 'maintenance'
    && (event.endDate ?? event.date).getTime() >= Date.now();
  const timings = event.specialTimings;
  return (
    <div className="pb-8">
      <div className="container-page pt-5">
        {calendar}
        <header className="mt-4 grid overflow-hidden rounded-3xl bg-temple-deep text-white shadow-card md:grid-cols-[2fr_3fr]">
          <div className="relative min-h-48 md:min-h-72">
            <EventArtwork url={event.imageUrl} eager />
          </div>
          <div className="space-y-4 p-5 sm:p-8">
            <time dateTime={event.date.toISOString()} className="flex items-center gap-2 text-sm font-semibold text-temple-gold-300">
              <CalendarDays size={17} aria-hidden />
              {event.date.toLocaleDateString(dateLocale, { dateStyle: 'full' })} · {event.date.toLocaleTimeString(dateLocale, { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase()}
            </time>
            <h1 className="font-display text-3xl font-bold text-white sm:text-5xl">{localised(event, 'name')}</h1>
            <p className="text-sm leading-relaxed text-white/90 sm:text-base">{localised(event, 'description')}</p>
            <dl className="flex flex-wrap gap-x-7 gap-y-3 border-t border-white/20 pt-4 text-sm">
              {timings && <div>
                <dt className="flex items-center gap-2 text-xs text-white/75"><Clock size={14}/>{t('events.specialTimings')}</dt>
                <dd className="mt-1 font-semibold">{to12Hour(timings.open)} – {to12Hour(timings.close)}
                  {timings.evening && <span className="block">{to12Hour(timings.evening.open)} – {to12Hour(timings.evening.close)}</span>}
                </dd>
              </div>}
              <div>
                <dt className="flex items-center gap-2 text-xs text-white/75"><Users size={14}/>{t('events.expectedCrowd')}</dt>
                <dd className="mt-1 font-semibold">{t(crowdLabels[event.expectedCrowd])}</dd>
              </div>
              {event.volunteersNeeded != null && <div>
                <dt className="text-xs text-white/75">{t('events.volunteers')}</dt>
                <dd className="mt-1 font-semibold">{event.volunteersAssigned ?? 0} / {event.volunteersNeeded}</dd>
              </div>}
            </dl>
          </div>
        </header>
        {event.id === 'evt-thaipusam-2027' && <ThaipusamNotice />}
        {offers && <>
          <div className="mt-5 grid scroll-mt-24 grid-cols-2 gap-3">
            {actions.map(({ id, title, hint, Icon }) => (
              <button key={id} type="button" aria-pressed={action === id} aria-controls={'festival-' + id}
                onClick={e => {
                  setAction(id);
                  const controls = e.currentTarget.parentElement;
                  if (window.matchMedia('(max-width: 1023px)').matches) {
                    requestAnimationFrame(() => controls?.scrollIntoView({ block: 'start' }));
                  }
                }}
                className={cn('relative flex flex-col gap-2 rounded-2xl border p-3 text-left text-temple-deep transition sm:flex-row sm:items-center sm:gap-4 sm:p-5 sm:pr-11',
                  action === id ? 'border-temple-deep bg-[#eef5ee] ring-1 ring-inset ring-temple-deep' : 'border-line bg-white hover:border-temple-gold')}>
                <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl', action === id ? 'bg-temple-deep text-temple-gold-300' : 'bg-ivory text-temple-gold-700')}>
                  <Icon size={21} aria-hidden />
                </span>
                <span>
                  <strong className="block text-sm sm:text-lg">{t(title)}</strong>
                  <span className="mt-1 block text-xs text-ink-soft sm:text-sm">{t(hint)}</span>
                </span>
                  {action === id && <span className="absolute right-3 top-4 grid h-5 w-5 place-items-center rounded-full bg-temple-deep text-white sm:top-1/2 sm:-translate-y-1/2">
                    <Check size={14} aria-hidden />
                  </span>}
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-ink-soft">{t('offering.' + action + 'Notice')}</p>
        </>}
      </div>
      {offers && <div key={event.id}>
        <div id="festival-seva" hidden={action !== 'seva'}><SevaForm event={event} embedded /></div>
        <div id="festival-donate" hidden={action !== 'donate'}><DonateForm event={event} embedded /></div>
      </div>}
    </div>
  );
}
