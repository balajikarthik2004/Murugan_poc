import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { BellRing, Mail, MessageSquare, Smartphone } from 'lucide-react';
import { getNotifications } from '@/lib/services';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { Badge } from '@/components/ui';
import { ToggleRow } from '@/components/common';
import { HubBanner } from '@/components/account/HubBanner';
import { dateLocale } from '@/i18n';
import { cn } from '@/lib/cn';

const CHANNELS = [
  { id: 'sms', Icon: Smartphone, key: 'account.channelSms' },
  { id: 'whatsapp', Icon: MessageSquare, key: 'account.channelWhatsapp' },
  { id: 'email', Icon: Mail, key: 'account.channelEmail' },
] as const;

export default function AlertPreferencesPage() {
  const { t } = useTranslation();
  const profile = useDevoteeAuthStore((s) => s.profile)!;
  const updatePreferences = useDevoteeAuthStore((s) => s.updatePreferences);
  const prefs = profile.preferences;
  const [dismissed, setDismissed] = useState<string[]>([]);
  const recent = getNotifications()
    .slice(0, 6)
    .filter((n) => !dismissed.includes(n.id));

  function toggle(
    key: 'festivalAlerts' | 'crowdAdvisories' | 'sevaReminders' | 'donationReceipts',
    label: string,
  ) {
    const next = !prefs[key];
    updatePreferences({ [key]: next });
    toast.success(
      next ? t('account.alertOn', { name: label }) : t('account.alertOff', { name: label }),
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <HubBanner
        eyebrow={t('hub.nav.alerts')}
        title={t('account.alertsTitle')}
        subtitle={t('account.alertsBlurb')}
        backTo="/account"
        backLabel={t('hub.nav.dashboard')}
      />

      {/* Alert cards with dark left accent bar (omg-devi /notifications style) */}
      <section className="space-y-3">
        <h2 className="omg-heading text-base font-bold text-[#0B2F25]">
          {t('account.recentAlerts')}
        </h2>
        <div className="space-y-3">
          {recent.map((item) => (
            <div
              key={item.id}
              className="omg-card flex flex-wrap items-center justify-between gap-3 border-l-4 border-l-[#0B2F25] p-4"
            >
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#FAF6F0] text-[#C48437]">
                  <BellRing className="h-4 w-4" aria-hidden />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-[#0B2F25]">{item.title}</p>
                    <Badge tone="neutral">
                      {item.sentAt.toLocaleDateString(dateLocale, { day: 'numeric', month: 'short' })}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#756E65]">{item.body}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Link
                  to="/crowd"
                  className="rounded-full bg-[#0B2F25] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0D3B2E]"
                >
                  {t('common.viewDetails')}
                </Link>
                <button
                  type="button"
                  onClick={() => setDismissed((d) => [...d, item.id])}
                  className="rounded-full border border-[#E8E2D5] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#756E65] hover:border-[#0B2F25] hover:text-[#0B2F25]"
                >
                  {t('common.close')}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="omg-card p-5">
        <h2 className="omg-heading mb-1 text-base font-bold text-[#0B2F25]">
          {t('account.alertsTitle')}
        </h2>
        <p className="mb-4 text-xs text-[#756E65]">{t('account.alertsBlurb')}</p>

        <div className="divide-y divide-[#E8E2D5]">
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
      </section>

      <section className="omg-card p-5">
        <h2 className="omg-heading mb-1 text-base font-bold text-[#0B2F25]">
          {t('account.channelTitle')}
        </h2>
        <p className="mb-4 text-xs text-[#756E65]">{t('account.channelBlurb')}</p>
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
                    ? 'border-[#0B2F25] bg-[#FAF6F0] ring-1 ring-[#0B2F25]'
                    : 'border-[#E8E2D5] bg-white hover:border-[#C48437]',
                )}
              >
                <channel.Icon
                  className={cn('h-4 w-4 shrink-0', active ? 'text-[#C48437]' : 'text-[#756E65]')}
                  aria-hidden
                />
                <span className="text-sm font-bold text-[#0B2F25]">{t(channel.key)}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-[#756E65]">
          {prefs.channel === 'email' && !profile.email
            ? t('account.channelNeedsEmail')
            : t('account.channelSentTo', {
                target: prefs.channel === 'email' ? profile.email : profile.phone,
              })}
        </p>
      </section>
    </div>
  );
}
