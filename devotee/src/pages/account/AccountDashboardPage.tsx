import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarDays,
  HeartHandshake,
  Ticket,
  TrendingUp,
  UtensilsCrossed,
} from 'lucide-react';
import { activityFor, formatINR, planFor, type DevoteeActivity } from '@shared/index';
import { getUpcomingEvents } from '@/lib/services';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { useBookingStore } from '@/store/bookingStore';
import { useCountdown, useLiveCrowd, useLocalisedField } from '@/hooks';
import { Badge, ButtonLink, Card, CardTitle, EmptyState, ProgressBar } from '@/components/ui';
import { CrowdMeter } from '@/components/common';
import { ActivityRow } from '@/components/account/ActivityRow';
import { dateLocale } from '@/i18n';
import { cn } from '@/lib/cn';

/** The devotee's own front page: what is booked, what was given, what is next. */
export default function AccountDashboardPage() {
  const { t } = useTranslation();
  const profile = useDevoteeAuthStore((s) => s.profile)!;
  const activeToken = useBookingStore((s) => s.activeToken);
  const localised = useLocalisedField();
  const { snapshot } = useLiveCrowd();

  const activity = useMemo(() => activityFor(profile.devoteeId), [profile.devoteeId]);
  const nextEvent = useMemo(() => getUpcomingEvents(1)[0], []);
  const countdown = useCountdown(nextEvent?.date ?? new Date());

  const plan = planFor(profile.membership.tier);

  const totals = useMemo(() => {
    const given = activity
      .filter((a) => a.kind === 'donation' || a.kind === 'annadanam' || a.kind === 'seva')
      .reduce((sum, a) => sum + (a.amount ?? 0), 0);
    return {
      given,
      darshans: activity.filter((a) => a.kind === 'darshan').length,
      sevas: activity.filter((a) => a.kind === 'seva').length,
    };
  }, [activity]);

  return (
    <div className="space-y-6">
      {/* ------------------------------------------------------ Stat strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <MiniStat
          icon={<HeartHandshake className="h-4 w-4" />}
          label={t('account.totalGiven')}
          value={formatINR(totals.given)}
          note={t('account.sinceJoining', {
            date: profile.joinedAt.toLocaleDateString(dateLocale, {
              month: 'short',
              year: 'numeric',
            }),
          })}
        />
        <MiniStat
          icon={<Ticket className="h-4 w-4" />}
          label={t('account.darshansBooked')}
          value={String(totals.darshans)}
          note={t('account.sevasBooked', { count: totals.sevas })}
        />
        <MiniStat
          icon={<UtensilsCrossed className="h-4 w-4" />}
          label={t('account.mealsSponsored')}
          value={String(profile.membership.mealCreditsUsed)}
          note={
            profile.membership.mealCreditsTotal > 0
              ? t('account.ofCredits', { total: profile.membership.mealCreditsTotal })
              : t('account.noCredits')
          }
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          {/* --------------------------------------------- Active token */}
          <Card>
            <div className="mb-4 flex items-center justify-between gap-3">
              <CardTitle>{t('account.nextDarshan')}</CardTitle>
              {activeToken && <Badge tone="green">{t(`darshan.status.${activeToken.status}`)}</Badge>}
            </div>

            {activeToken ? (
              <div className="flex flex-wrap items-center gap-5">
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-lg font-bold text-temple-deep">
                    {activeToken.tokenNumber}
                  </p>
                  <p className="mt-1 text-sm text-ink-soft">
                    {activeToken.slotTime} · {t('darshan.persons', { count: activeToken.devotee.count })}
                  </p>
                  <p className="mt-3 text-xs text-ink-mute">
                    {t('account.liveWait', { minutes: snapshot.estimatedWaitMin })}
                  </p>
                </div>
                <ButtonLink to="/darshan/status" variant="outline" size="sm">
                  {t('account.viewToken')}
                </ButtonLink>
              </div>
            ) : (
              <EmptyState
                title={t('account.noToken')}
                body={t('account.noTokenBody')}
                action={
                  <ButtonLink to="/darshan" size="sm">
                    {t('nav.darshan')}
                  </ButtonLink>
                }
              />
            )}
          </Card>

          {/* ------------------------------------------ Recent activity */}
          <Card>
            <div className="mb-4 flex items-center justify-between gap-3">
              <CardTitle>{t('account.recentActivity')}</CardTitle>
              <Link
                to="/account/bookings"
                className="inline-flex items-center gap-1 text-xs font-semibold text-temple-deep hover:text-temple-gold-700"
              >
                {t('account.viewAll')}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
            <ul className="divide-y divide-line">
              {activity.slice(0, 6).map((item: DevoteeActivity) => (
                <ActivityRow key={item.id} item={item} />
              ))}
            </ul>
          </Card>
        </div>

        <div className="space-y-6">
          {/* ------------------------------------------------ Membership */}
          <Card>
            <CardTitle className="mb-3">{t('account.navMembership')}</CardTitle>
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-display text-xl font-semibold text-temple-deep">
                {localised(plan, 'name')}
              </p>
              <Badge
                tone={
                  profile.membership.status === 'expired'
                    ? 'crimson'
                    : profile.membership.status === 'expiring'
                      ? 'saffron'
                      : profile.membership.status === 'active'
                        ? 'green'
                        : 'neutral'
                }
              >
                {t(`account.membershipStatus.${profile.membership.status}`)}
              </Badge>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              {localised(plan, 'tagline')}
            </p>

            {profile.membership.mealCreditsTotal > 0 && (
              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-ink-mute">{t('account.mealCredits')}</span>
                  <span className="font-mono font-semibold text-temple-deep">
                    {profile.membership.mealCreditsUsed}/{profile.membership.mealCreditsTotal}
                  </span>
                </div>
                <ProgressBar
                  value={profile.membership.mealCreditsUsed}
                  max={profile.membership.mealCreditsTotal}
                  label={t('account.mealCredits')}
                />
              </div>
            )}

            {profile.membership.renewsOn && (
              <p className="mt-4 text-xs text-ink-mute">
                {t('account.renewsOn', {
                  date: profile.membership.renewsOn.toLocaleDateString(dateLocale, {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  }),
                })}
              </p>
            )}

            <ButtonLink
              to="/account/membership"
              variant={profile.membership.tier === 'devotee' ? 'secondary' : 'outline'}
              size="sm"
              className="mt-4"
              fullWidth
            >
              {profile.membership.tier === 'devotee'
                ? t('account.upgrade')
                : t('account.manageMembership')}
            </ButtonLink>
          </Card>

          {/* --------------------------------------------- Live + event */}
          <Card>
            <CardTitle className="mb-3">{t('account.beforeYouCome')}</CardTitle>
            <CrowdMeter level={snapshot.overallDensity} />
            <p className="mt-3 text-xs leading-relaxed text-ink-mute">
              {t('account.liveWait', { minutes: snapshot.estimatedWaitMin })}
            </p>

            {nextEvent && (
              <div className="mt-5 rounded-xl border border-line bg-ivory-lo p-3.5">
                <p className="flex items-center gap-1.5 text-2xs font-bold uppercase tracking-wider text-temple-gold-700">
                  <CalendarDays className="h-3.5 w-3.5" aria-hidden />
                  {t('home.nextFestival')}
                </p>
                <p className="mt-1.5 font-display text-base font-semibold text-temple-deep">
                  {localised(nextEvent, 'name')}
                </p>
                <p className="mt-0.5 font-mono text-xs text-ink-soft">
                  {t('events.daysToGo', { count: countdown.days })}
                </p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

function MiniStat({
  icon,
  label,
  value,
  note,
  className,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  note?: string;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('card flex flex-col gap-2 p-5', className)}
    >
      <span className="flex items-center gap-2 text-2xs font-bold uppercase tracking-wider text-ink-mute">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-temple-gold-100 text-temple-gold-700">
          {icon}
        </span>
        {label}
      </span>
      <span className="font-display text-2xl font-semibold tabular text-temple-deep">{value}</span>
      {note && (
        <span className="flex items-center gap-1 text-xs text-ink-mute">
          <TrendingUp className="h-3 w-3" aria-hidden />
          {note}
        </span>
      )}
    </motion.div>
  );
}
