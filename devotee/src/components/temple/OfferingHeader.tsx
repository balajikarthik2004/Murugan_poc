import type { TempleEvent } from '@shared/index';
import { useLocalisedField } from '@/hooks';
import { dateLocale } from '@/i18n';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui';

const ARTWORK = {
  donate: { src: 'about-temple-aerial.jpg', alt: 'landing.aboutAlt', crop: 'object-[center_49%]' },
  seva: { src: 'festival-card-lamp.png', alt: 'landing.lampsAlt', crop: 'object-center' },
} as const;

export function OfferingHeader({ kind, event }: { kind: keyof typeof ARTWORK; event?: TempleEvent }) {
  const { t } = useTranslation();
  const image = ARTWORK[kind];
  const localised = useLocalisedField();

  return (
    <section className="border-b border-temple-gold/35 bg-green-gradient text-ivory">
      <div className="container-page grid items-center gap-4 py-5 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] sm:gap-8 sm:py-7">
        <div className="min-w-0">
          <Badge tone="gold">{t('landing.demo')}</Badge>
          <h1 className="mt-2 text-2xl font-bold text-ivory sm:text-3xl">{event ? localised(event, 'name') : t(`${kind}.title`)}</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-ivory/85">{event ? (t(kind === 'seva' ? 'events.book' : 'events.give') + ' · ' + event.date.toLocaleDateString(dateLocale, { dateStyle: 'full' })) : t(`${kind}.subtitle`)}</p>
          <p className="mt-2 text-xs leading-relaxed text-temple-gold-300">{t(`offering.${kind}Notice`)}</p>
        </div>
        <div className="relative aspect-[3/1] overflow-hidden rounded-xl border border-temple-gold/30 sm:aspect-[2.6/1]">
          <img
            src={event?.imageUrl || `/assets/temple/${image.src}`}
            alt={event ? '' : t(image.alt)}
            decoding="async"
            className={`absolute inset-0 h-full w-full object-cover ${image.crop}`}
          />
        </div>
      </div>
    </section>
  );
}
