import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, UtensilsCrossed } from 'lucide-react';
import { activityFor, formatINR, formatNumber, planFor } from '@shared/index';
import { getAnnadanamToday, getTotalMealsServed } from '@/lib/services';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { useLocalisedField } from '@/hooks';
import { EmptyState, ProgressBar } from '@/components/ui';
import { ActivityRow } from '@/components/account/ActivityRow';
import { HubBanner } from '@/components/account/HubBanner';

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
      <HubBanner
        eyebrow={t('hub.nav.annadanam')}
        title={t('hub.nav.annadanam')}
        subtitle={t('hub.navDesc.annadanam')}
        backTo="/account"
        backLabel={t('hub.nav.dashboard')}
        right={
          <Link
            to="/annadanam"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0B2F25] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#0D3B2E]"
          >
            {t('account.sponsorMeal')}
            <ArrowRight className="h-3.5 w-3.5 text-[#F0BE60]" aria-hidden />
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="omg-card p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C48437]">
            {t('account.yourSponsorships')}
          </p>
          <p className="omg-heading mt-2 text-2xl font-extrabold text-[#0B2F25]">
            {formatINR(given)}
          </p>
          <p className="mt-1 text-xs text-[#756E65]">
            {t('account.donationCount', { count: sponsorships.length })}
          </p>
        </div>
        <div className="omg-card p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C48437]">
            {t('account.creditsRemaining')}
          </p>
          <p className="omg-heading mt-2 text-2xl font-extrabold text-[#0B2F25]">{remaining}</p>
          <p className="mt-1 text-xs text-[#756E65]">
            {credits.mealCreditsTotal > 0
              ? t('account.ofCredits', { total: credits.mealCreditsTotal })
              : t('account.noCredits')}
          </p>
        </div>
        <div className="omg-card p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C48437]">
            {t('account.templeWideLabel')}
          </p>
          <p className="omg-heading mt-2 text-2xl font-extrabold text-[#0B2F25]">
            {formatNumber(lifetimeMeals)}
          </p>
          <p className="mt-1 text-xs text-[#756E65]">{t('account.templeWide')}</p>
        </div>
      </div>

      {credits.mealCreditsTotal > 0 && (
        <section className="omg-card p-5">
          <h2 className="omg-heading mb-1 text-base font-bold text-[#0B2F25]">
            {localised(plan, 'name')}
          </h2>
          <p className="mb-4 text-xs leading-relaxed text-[#756E65]">
            {t('account.mealCreditsNote')}
          </p>
          <ProgressBar
            value={credits.mealCreditsUsed}
            max={credits.mealCreditsTotal}
            label={t('account.mealCredits')}
          />
          <p className="mt-2 num text-xs font-semibold text-[#756E65]">
            {credits.mealCreditsUsed}/{credits.mealCreditsTotal}
          </p>
        </section>
      )}

      <section className="omg-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="omg-heading text-base font-bold text-[#0B2F25]">
            {t('account.annadanamToday')}
          </h2>
          <Link
            to="/annadanam"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E2D5] bg-[#FAF6F0] px-4 py-1.5 text-xs font-bold text-[#0B2F25] hover:border-[#C48437]"
          >
            {t('account.sponsorMeal')}
          </Link>
        </div>
        <ProgressBar
          value={today.servedMeals}
          max={Math.max(1, today.plannedMeals)}
          tone="green"
          label={t('account.annadanamToday')}
        />
        <p className="mt-2.5 num text-xs text-[#756E65]">
          {formatNumber(today.servedMeals)} / {formatNumber(today.plannedMeals)} {t('account.mealsLabel')}
        </p>
      </section>

      <section className="omg-card p-5">
        <h2 className="omg-heading mb-4 text-base font-bold text-[#0B2F25]">
          {t('account.sponsorshipHistory')}
        </h2>
        {sponsorships.length === 0 ? (
          <EmptyState
            icon={<UtensilsCrossed className="h-6 w-6" />}
            title={t('account.noSponsorships')}
            body={t('account.noSponsorshipsBody')}
          />
        ) : (
          <ul className="divide-y divide-[#E8E2D5]">
            {sponsorships.map((item) => (
              <ActivityRow key={item.id} item={item} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
