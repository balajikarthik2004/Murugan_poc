import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { UtensilsCrossed } from 'lucide-react';
import { activityFor, formatINR, formatNumber, planFor } from '@shared/index';
import { getAnnadanamToday, getTotalMealsServed } from '@/lib/services';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { useLocalisedField } from '@/hooks';
import { ButtonLink, Card, CardTitle, EmptyState, ProgressBar } from '@/components/ui';
import { ActivityRow } from '@/components/account/ActivityRow';

/** What this devotee has sponsored, and what their tier still entitles them to. */
export default function AccountAnnadanamPage() {
  const { t } = useTranslation();
  const profile = useDevoteeAuthStore((s) => s.profile)!;
  const localised = useLocalisedField();

  const sponsorships = useMemo(
    () => activityFor(profile.devoteeId).filter((a) => a.kind === 'annadanam'),
    [profile.devoteeId],
  );
  const today = useMemo(() => getAnnadanamToday(), []);
  const lifetimeMeals = useMemo(() => getTotalMealsServed(), []);

  const plan = planFor(profile.membership.tier);
  const credits = profile.membership;
  const remaining = Math.max(0, credits.mealCreditsTotal - credits.mealCreditsUsed);
  const given = sponsorships.reduce((sum, s) => sum + (s.amount ?? 0), 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="eyebrow">{t('account.yourSponsorships')}</p>
          <p className="mt-2 font-display text-2xl font-semibold text-temple-deep">
            {formatINR(given)}
          </p>
          <p className="mt-1 text-xs text-ink-mute">
            {t('account.donationCount', { count: sponsorships.length })}
          </p>
        </Card>
        <Card>
          <p className="eyebrow">{t('account.creditsRemaining')}</p>
          <p className="mt-2 font-display text-2xl font-semibold text-temple-deep">{remaining}</p>
          <p className="mt-1 text-xs text-ink-mute">
            {credits.mealCreditsTotal > 0
              ? t('account.ofCredits', { total: credits.mealCreditsTotal })
              : t('account.noCredits')}
          </p>
        </Card>
        <Card>
          <p className="eyebrow">{t('account.templeWideLabel')}</p>
          <p className="mt-2 font-display text-2xl font-semibold text-temple-deep">
            {formatNumber(lifetimeMeals)}
          </p>
          <p className="mt-1 text-xs text-ink-mute">{t('account.templeWide')}</p>
        </Card>
      </div>

      {credits.mealCreditsTotal > 0 && (
        <Card>
          <CardTitle className="mb-1">{localised(plan, 'name')}</CardTitle>
          <p className="mb-4 text-sm leading-relaxed text-ink-soft">
            {t('account.mealCreditsNote')}
          </p>
          <ProgressBar
            value={credits.mealCreditsUsed}
            max={credits.mealCreditsTotal}
            label={t('account.mealCredits')}
          />
          <p className="mt-2 font-mono text-xs text-ink-mute">
            {credits.mealCreditsUsed}/{credits.mealCreditsTotal}
          </p>
        </Card>
      )}

      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <CardTitle>{t('account.annadanamToday')}</CardTitle>
          <ButtonLink to="/annadanam" variant="secondary" size="sm">
            {t('account.sponsorMeal')}
          </ButtonLink>
        </div>
        <ProgressBar
          value={today.servedMeals}
          max={Math.max(1, today.plannedMeals)}
          tone="green"
          label={t('account.annadanamToday')}
        />
        <p className="mt-2.5 font-mono text-xs text-ink-mute">
          {formatNumber(today.servedMeals)} / {formatNumber(today.plannedMeals)}
        </p>
      </Card>

      <Card>
        <CardTitle className="mb-4">{t('account.sponsorshipHistory')}</CardTitle>
        {sponsorships.length === 0 ? (
          <EmptyState
            icon={<UtensilsCrossed className="h-6 w-6" />}
            title={t('account.noSponsorships')}
            body={t('account.noSponsorshipsBody')}
            action={
              <ButtonLink to="/annadanam" size="sm">
                {t('account.sponsorMeal')}
              </ButtonLink>
            }
          />
        ) : (
          <ul className="divide-y divide-line">
            {sponsorships.map((item) => (
              <ActivityRow key={item.id} item={item} />
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
