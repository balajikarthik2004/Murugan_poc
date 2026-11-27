import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Bell, CalendarDays, Info, Ticket, TriangleAlert, Users } from 'lucide-react';
import type { DevoteeNotification, NotificationCategory } from '@shared/index';
import { getNotifications } from '@/lib/services';
import { useLanguage } from '@/hooks';
import { usePrefsStore } from '@/store/prefsStore';
import { Badge, Button, Card, CardTitle, EmptyState } from '@/components/ui';
import { PageHeader, ToggleRow } from '@/components/common';
import { cn } from '@/lib/cn';
import { dateLocale } from '@/i18n';

const CATEGORY_META: Record<
  NotificationCategory,
  { tone: 'gold' | 'crimson' | 'green' | 'saffron' | 'neutral'; Icon: typeof Bell; labelKey: string }
> = {
  festival: { tone: 'gold', Icon: CalendarDays, labelKey: 'notifications.categoryFestival' },
  crowd: { tone: 'saffron', Icon: Users, labelKey: 'notifications.categoryCrowd' },
  darshan: { tone: 'green', Icon: Ticket, labelKey: 'notifications.categoryDarshan' },
  general: { tone: 'neutral', Icon: Info, labelKey: 'notifications.categoryGeneral' },
  emergency: { tone: 'crimson', Icon: TriangleAlert, labelKey: 'notifications.categoryEmergency' },
};

export default function NotificationsPage() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const seeded = useMemo(() => getNotifications(), []);
  const [readIds, setReadIds] = useState<Set<string>>(
    () => new Set(seeded.filter((n) => n.read).map((n) => n.id)),
  );

  const prefs = usePrefsStore();

  function markAllRead() {
    setReadIds(new Set(seeded.map((n) => n.id)));
  }

  return (
    <>
      <PageHeader
        title={t('notifications.title')}
        subtitle={t('notifications.subtitle')}
        action={
          <Button variant="outline" size="sm" onClick={markAllRead} className="border-ivory/50 text-ivory">
            {t('notifications.markRead')}
          </Button>
        }
      />

      <div className="container-page grid gap-8 py-8 lg:grid-cols-[1fr_20rem]">
        <section className="space-y-3">
          {seeded.length === 0 ? (
            <EmptyState icon={<Bell className="h-10 w-10" />} title={t('notifications.empty')} />
          ) : (
            seeded.map((item, index) => (
              <NotificationRow
                key={item.id}
                item={item}
                index={index}
                isRead={readIds.has(item.id)}
                language={language}
                onRead={() => setReadIds((prev) => new Set(prev).add(item.id))}
              />
            ))
          )}
        </section>

        <aside>
          <Card className="sticky top-20 space-y-2">
            <CardTitle className="mb-2">{t('notifications.preferences')}</CardTitle>
            <ToggleRow
              label={t('notifications.prefFestivals')}
              checked={prefs.notifyFestivals}
              onChange={() => prefs.toggleNotify('notifyFestivals')}
            />
            <ToggleRow
              label={t('notifications.prefCrowd')}
              checked={prefs.notifyCrowd}
              onChange={() => prefs.toggleNotify('notifyCrowd')}
            />
            <ToggleRow
              label={t('notifications.prefDarshan')}
              checked={prefs.notifyDarshan}
              onChange={() => prefs.toggleNotify('notifyDarshan')}
            />
            <ToggleRow
              label={t('notifications.prefGeneral')}
              checked={prefs.notifyGeneral}
              onChange={() => prefs.toggleNotify('notifyGeneral')}
            />
          </Card>
        </aside>
      </div>
    </>
  );
}

function NotificationRow({
  item,
  index,
  isRead,
  language,
  onRead,
}: {
  item: DevoteeNotification;
  index: number;
  isRead: boolean;
  language: string;
  onRead: () => void;
}) {
  const { t } = useTranslation();
  const meta = CATEGORY_META[item.category];

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.25) }}
      onClick={onRead}
      className={cn(
        'card flex cursor-pointer gap-4 p-4 transition-colors',
        !isRead && 'border-l-4 border-temple-gold bg-temple-gold/5',
      )}
    >
      <span
        className={cn(
          'grid h-10 w-10 shrink-0 place-items-center rounded-xl',
          item.category === 'crowd'
            ? 'bg-temple-saffron/15 text-temple-saffron'
            : item.category === 'festival'
              ? 'bg-temple-gold/15 text-[#b87a1c]'
              : item.category === 'darshan'
                ? 'bg-temple-green/15 text-temple-green'
                : 'bg-slate/10 text-slate',
        )}
      >
        <meta.Icon className="h-5 w-5" aria-hidden />
      </span>

      <div className="flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display text-base text-maroon">
            {language === 'ta' ? item.titleTA : item.title}
          </h2>
          <Badge tone={meta.tone}>{t(meta.labelKey)}</Badge>
          {!isRead && <span className="h-2 w-2 rounded-full bg-temple-crimson" aria-label="Unread" />}
        </div>
        <p className="text-sm leading-relaxed text-slate">
          {language === 'ta' ? item.bodyTA : item.body}
        </p>
        <p className="text-xs text-slate-soft">
          {item.sentAt.toLocaleDateString(dateLocale, { day: 'numeric', month: 'short' })} ·{' '}
          {item.sentAt.toLocaleTimeString(dateLocale, { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </motion.article>
  );
}
