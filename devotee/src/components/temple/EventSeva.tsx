import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Flame } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { TempleEvent } from '@shared/index';
import { cn } from '@/lib/cn';

const DEFAULT_ARTWORK = '/assets/temple/festival-card-lamp.png';
const ARTWORK_POSITION: Record<string, string> = {
  'cultural.jpg': 'object-[center_15%]',
  'kandha-sashti-vel.png': 'object-[center_5%]',
  'shrine-ganapathi-illustration.png': 'object-[center_40%]',
  'visit-complex.jpg': 'object-[center_60%]',
};

export function EventArtwork({ url, eager = false }: { url: string; eager?: boolean }) {
  const { t } = useTranslation();
  const [failed, setFailed] = useState(false);
  const src = failed || !url ? DEFAULT_ARTWORK : url;
  const filename = src.split('/').pop() ?? '';
  const subject = filename.replace(/\.[^.]+$/, '');

  return (
    <img
      src={src}
      alt={t(`events.artwork.${subject}`, { defaultValue: t('events.artwork.default') })}
      className={cn('absolute inset-0 h-full w-full object-cover', ARTWORK_POSITION[filename])}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={src === DEFAULT_ARTWORK ? undefined : () => setFailed(true)}
    />
  );
}

export function EventSeva({ event }: { event: TempleEvent }) {
  const { t } = useTranslation();
  const offers = event.type !== 'maintenance' && event.type !== 'cultural';
  return (
    <Link to={'/events/' + encodeURIComponent(event.id)}
      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-temple-deep px-5 text-sm font-semibold text-white transition-colors hover:bg-temple-deep-700">
      {offers && <Flame size={16} className="text-temple-gold-300" aria-hidden />}
      {t(offers ? 'events.seva' : 'common.viewDetails')}
      <ArrowRight size={15} aria-hidden />
    </Link>
  );
}
