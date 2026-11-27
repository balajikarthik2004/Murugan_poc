import { useTranslation } from 'react-i18next';
import { HeartHandshake, Sparkles, Ticket, UtensilsCrossed } from 'lucide-react';
import { formatINR, type DevoteeActivity } from '@shared/index';
import { useLocalisedField } from '@/hooks';
import { dateLocale } from '@/i18n';
import { cn } from '@/lib/cn';

const ICONS = {
  darshan: Ticket,
  seva: Sparkles,
  donation: HeartHandshake,
  annadanam: UtensilsCrossed,
  membership: Sparkles,
} as const;

const TINTS = {
  darshan: 'bg-temple-deep/8 text-temple-deep',
  seva: 'bg-temple-gold-100 text-temple-gold-700',
  donation: 'bg-temple-green-100 text-temple-green-700',
  annadanam: 'bg-temple-saffron-100 text-temple-saffron',
  membership: 'bg-temple-gold-100 text-temple-gold-700',
} as const;

/** One line in a devotee's history — used on the dashboard and the full lists. */
export function ActivityRow({ item }: { item: DevoteeActivity }) {
  const { t } = useTranslation();
  const localised = useLocalisedField();
  const Icon = ICONS[item.kind];

  return (
    <li className="flex items-center gap-3.5 py-3.5 first:pt-0 last:pb-0">
      <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-xl', TINTS[item.kind])}>
        <Icon className="h-4 w-4" aria-hidden />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-ink">
          {localised(item, 'title')}
        </span>
        <span className="block font-mono text-2xs text-ink-mute">{item.reference}</span>
      </span>

      <span className="shrink-0 text-right">
        {item.amount !== undefined && (
          <span className="block font-mono text-sm font-semibold tabular text-temple-deep">
            {formatINR(item.amount)}
          </span>
        )}
        <span className="block text-2xs text-ink-mute">
          {item.at.toLocaleDateString(dateLocale, { day: 'numeric', month: 'short', year: 'numeric' })}
        </span>
      </span>

      <span className="sr-only">{t(`account.activityStatus.${item.status}`)}</span>
    </li>
  );
}
