import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { TempleEvent } from '@shared/index';
import { getUpcomingEvents } from '@/lib/services';
import { ButtonLink } from '@/components/ui';

export function EventOffering({ page: Page }: { page: React.ComponentType<{ event?: TempleEvent }> }) {
  const [params] = useSearchParams();
  const { t } = useTranslation();
  const id = params.get('event');
  const event = id === null ? undefined : getUpcomingEvents().find(item => item.id === id && item.type !== 'maintenance' && item.type !== 'cultural');
  if (id !== null && !event) {
    return (
      <div className="container-page space-y-4 py-12 text-center">
        <p>{t('events.unavailable')}</p>
        <ButtonLink to="/events">{t('landing.upcomingEvents.calendar')}</ButtonLink>
      </div>
    );
  }
  return <Page key={id} event={event} />;
}
