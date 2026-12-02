import { useTranslation } from 'react-i18next';
import { MapPin } from 'lucide-react';

export function TempleLayoutMap() {
  const { t } = useTranslation();

  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-ivory-hi shadow-card">
      <img
        src="/assets/temple/visit-complex.jpg"
        alt={t('landing.visitAlt')}
        width={720}
        height={1280}
        loading="lazy"
        decoding="async"
        className="aspect-[4/3] w-full object-cover object-[center_54%] sm:aspect-[2/1] sm:max-h-[27rem] sm:object-[center_46%]"
      />
      <figcaption className="flex items-start gap-2 px-4 py-3 text-sm text-ink-soft sm:px-5">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-temple-gold-700" aria-hidden />
        {t('crowd.layoutCaption')}
      </figcaption>
    </figure>
  );
}
