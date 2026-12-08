import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Download } from 'lucide-react';
import { activityFor, formatINR, type DevoteeActivity } from '@shared/index';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { Badge, Button, EmptyState, Tab, TabList, TabPanel, Tabs } from '@/components/ui';
import { ActivityRow } from '@/components/account/ActivityRow';
import { HubBanner } from '@/components/account/HubBanner';
import { dateLocale } from '@/i18n';

type Filter = 'all' | 'darshan' | 'seva';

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

  const given = filtered
    .filter((a) => a.kind === 'donation' || a.kind === 'annadanam' || a.kind === 'seva')
    .reduce((s, a) => s + (a.amount ?? 0), 0);

  return (
    <div className="space-y-6">
      {/* omg-devi "My Journey" dark hero banner */}
      <HubBanner
        variant="dark"
        eyebrow={t('hub.nav.bookings')}
        title={t('account.bookingsTitle')}
        subtitle={t('hub.navDesc.bookings')}
        backTo="/account"
        backLabel={t('hub.nav.dashboard')}
        right={
          <Link
            to="/account/darshan"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#C48437] px-4 py-2 text-xs font-bold text-white shadow-sm hover:brightness-110"
          >
            {t('hub.dash.bookNow')}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        }
      />

      {/* 4-Column Stat Strip */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {[
          { label: t('hub.dash.darshans'), value: String(lists.darshan.length) },
          { label: t('hub.dash.poojas'), value: String(lists.seva.length) },
          { label: t('hub.dash.offered'), value: formatINR(given) },
          { label: t('hub.dash.meals'), value: String(profile.membership.mealCreditsUsed) },
        ].map((stat) => (
          <div key={stat.label} className="omg-card p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#C48437]">
              {stat.label}
            </p>
            <p className="omg-heading num mt-1 text-2xl font-extrabold text-[#0B2F25]">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <section className="omg-card p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="omg-heading text-base font-bold text-[#0B2F25]">
            {t('account.bookingsTitle')}
          </h2>
          <div className="flex items-center gap-2">
            <label htmlFor="year" className="text-xs font-semibold text-[#756E65]">
              {t('account.year')}
            </label>
            <select
              id="year"
              value={String(year)}
              onChange={(e) => setYear(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="rounded-full border border-[#E8E2D5] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B2F25]"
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
                <ul className="divide-y divide-[#E8E2D5]">
                  {lists[key].map((item) => (
                    <ActivityRow key={item.id} item={item} />
                  ))}
                </ul>
              )}
            </TabPanel>
          ))}
        </Tabs>
      </section>

      <section className="omg-card p-5">
        <h2 className="omg-heading mb-2 text-base font-bold text-[#0B2F25]">
          {t('account.sevaSummary')}
        </h2>
        <p className="text-sm leading-relaxed text-[#635D55]">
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
        <p className="mt-2 text-2xs text-[#756E65]">{t('account.statementNote')}</p>
      </section>
    </div>
  );
}
