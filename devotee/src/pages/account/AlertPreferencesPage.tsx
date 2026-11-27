import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { BellRing, Mail, MessageSquare, Smartphone } from 'lucide-react';
import { getNotifications } from '@/lib/services';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { Badge, Card, CardTitle } from '@/components/ui';
import { ToggleRow } from '@/components/common';
import { dateLocale } from '@/i18n';
import { cn } from '@/lib/cn';

const CHANNELS = [
  { id: 'sms', Icon: Smartphone, key: 'account.channelSms' },
  { id: 'whatsapp', Icon: MessageSquare, key: 'account.channelWhatsapp' },
  { id: 'email', Icon: Mail, key: 'account.channelEmail' },
] as const;

/** Which alerts this devotee receives, and where they are sent. */
export default function AlertPreferencesPage() {
  const { t } = useTranslation();
  const profile = useDevoteeAuthStore((s) => s.profile)!;
  const updatePreferences = useDevoteeAuthStore((s) => s.updatePreferences);
  const prefs = profile.preferences;
  const recent = getNotifications().slice(0, 6);

  function toggle(key: 'festivalAlerts' | 'crowdAdvisories' | 'sevaReminders' | 'donationReceipts', label: string) {
    const next = !prefs[key];
    updatePreferences({ [key]: next });
    toast.success(
      next ? t('account.alertOn', { name: label }) : t('account.alertOff', { name: label }),
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardTitle className="mb-1">{t('account.alertsTitle')}</CardTitle>
        <p className="mb-5 text-sm text-ink-mute">{t('account.alertsBlurb')}</p>

        <div className="divide-y divide-line">
          <ToggleRow
            label={t('account.prefFestivals')}
            description={t('account.prefFestivalsBody')}
            checked={prefs.festivalAlerts}
            onChange={() => toggle('festivalAlerts', t('account.prefFestivals'))}
          />
          <ToggleRow
            label={t('account.prefCrowd')}
            description={t('account.prefCrowdBody')}
            checked={prefs.crowdAdvisories}
            onChange={() => toggle('crowdAdvisories', t('account.prefCrowd'))}
          />
          <ToggleRow
            label={t('account.prefSeva')}
            description={t('account.prefSevaBody')}
            checked={prefs.sevaReminders}
            onChange={() => toggle('sevaReminders', t('account.prefSeva'))}
          />
          <ToggleRow
            label={t('account.prefReceipts')}
            description={t('account.prefReceiptsBody')}
            checked={prefs.donationReceipts}
            onChange={() => toggle('donationReceipts', t('account.prefReceipts'))}
          />
        </div>
      </Card>

      <Card>
        <CardTitle className="mb-1">{t('account.channelTitle')}</CardTitle>
        <p className="mb-4 text-sm text-ink-mute">{t('account.channelBlurb')}</p>
        <div className="grid gap-3 sm:grid-cols-3">
          {CHANNELS.map((channel) => {
            const active = prefs.channel === channel.id;
            return (
              <button
                key={channel.id}
                type="button"
                onClick={() => updatePreferences({ channel: channel.id })}
                aria-pressed={active}
                className={cn(
                  'flex items-center gap-2.5 rounded-xl border p-3.5 text-left transition-all',
                  active
                    ? 'border-temple-gold bg-temple-gold-100 ring-2 ring-temple-gold/25'
                    : 'border-line bg-ivory-hi hover:border-line-strong',
                )}
              >
                <channel.Icon
                  className={cn(
                    'h-4 w-4 shrink-0',
                    active ? 'text-temple-gold-700' : 'text-ink-mute',
                  )}
                  aria-hidden
                />
                <span className="text-sm font-semibold text-ink">{t(channel.key)}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-2xs text-ink-mute">
          {prefs.channel === 'email' && !profile.email
            ? t('account.channelNeedsEmail')
            : t('account.channelSentTo', {
                target: prefs.channel === 'email' ? profile.email : profile.phone,
              })}
        </p>
      </Card>

      <Card>
        <CardTitle className="mb-4">{t('account.recentAlerts')}</CardTitle>
        <ul className="divide-y divide-line">
          {recent.map((item) => (
            <li key={item.id} className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-ivory-lo text-temple-deep">
                <BellRing className="h-3.5 w-3.5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-ink">{item.title}</span>
                <span className="block text-xs leading-relaxed text-ink-soft">{item.body}</span>
              </span>
              <Badge tone="neutral" className="shrink-0">
                {item.sentAt.toLocaleDateString(dateLocale, { day: 'numeric', month: 'short' })}
              </Badge>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
