import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Download } from 'lucide-react';
import { activityFor, formatINR, type DevoteeActivity } from '@shared/index';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { Badge, Button, Card, CardTitle, EmptyState, Tab, TabList, TabPanel, Tabs } from '@/components/ui';
import { ActivityRow } from '@/components/account/ActivityRow';
import { dateLocale } from '@/i18n';

type Filter = 'all' | 'darshan' | 'seva';

/** Full darshan and seva history for the signed-in devotee. */
export default function BookingsPage() {
  const { t } = useTranslation();
  const profile = useDevoteeAuthStore((s) => s.profile)!;
  const [year, setYear] = useState<'all' | number>('all');

  const activity = useMemo(() => activityFor(profile.devoteeId), [profile.devoteeId]);

  const years = useMemo(
    () => [...new Set(activity.map((a) => a.at.getFullYear()))].sort((a, b) => b - a),
    [activity],
  );

  const filtered = useMemo(
    () => (year === 'all' ? activity : activity.filter((a) => a.at.getFullYear() === year)),
    [activity, year],
  );

  const lists: Record<Filter, DevoteeActivity[]> = {
    all: filtered.filter((a) => a.kind === 'darshan' || a.kind === 'seva'),
    darshan: filtered.filter((a) => a.kind === 'darshan'),
    seva: filtered.filter((a) => a.kind === 'seva'),
  };

  return (
    <div className="space-y-6">
      <Card>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <CardTitle>{t('account.bookingsTitle')}</CardTitle>
          <div className="flex items-center gap-2">
            <label htmlFor="year" className="text-xs font-semibold text-ink-mute">
              {t('account.year')}
            </label>
            <select
              id="year"
              value={String(year)}
              onChange={(e) => setYear(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="rounded-lg border border-line-strong bg-white px-2.5 py-1.5 text-xs font-semibold text-ink"
            >
              <option value="all">{t('account.allYears')}</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        <Tabs defaultValue="all">
          <TabList>
            <Tab value="all">{t('account.tabAll')} ({lists.all.length})</Tab>
            <Tab value="darshan">{t('nav.darshan')} ({lists.darshan.length})</Tab>
            <Tab value="seva">{t('nav.seva')} ({lists.seva.length})</Tab>
          </TabList>

          {(['all', 'darshan', 'seva'] as Filter[]).map((key) => (
            <TabPanel key={key} value={key}>
              {lists[key].length === 0 ? (
                <EmptyState title={t('account.nothingHere')} body={t('account.nothingHereBody')} />
              ) : (
                <ul className="divide-y divide-line">
                  {lists[key].map((item) => (
                    <ActivityRow key={item.id} item={item} />
                  ))}
                </ul>
              )}
            </TabPanel>
          ))}
        </Tabs>
      </Card>

      <Card>
        <CardTitle className="mb-2">{t('account.sevaSummary')}</CardTitle>
        <p className="text-sm leading-relaxed text-ink-soft">
          {t('account.sevaSummaryBody', {
            count: lists.seva.length,
            amount: formatINR(lists.seva.reduce((s, a) => s + (a.amount ?? 0), 0)),
          })}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Badge tone="neutral">
            {t('account.lastVisit', {
              date:
                activity[0]?.at.toLocaleDateString(dateLocale, {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                }) ?? '—',
            })}
          </Badge>
          <Button variant="outline" size="sm" leftIcon={<Download className="h-4 w-4" />} disabled>
            {t('account.downloadStatement')}
          </Button>
        </div>
        <p className="mt-2 text-2xs text-ink-mute">{t('account.statementNote')}</p>
      </Card>
    </div>
  );
}
