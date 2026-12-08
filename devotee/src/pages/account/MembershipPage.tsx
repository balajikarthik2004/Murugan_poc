import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  Check,
  Crown,
  Loader2,
  Minus,
  ParkingCircle,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import {
  MEMBERSHIP_PLANS,
  TEMPLE,
  formatINR,
  planFor,
  type Language,
  type MembershipTier,
} from '@shared/index';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { useLanguage, useLocalisedField } from '@/hooks';
import { Badge, Button, Modal, ProgressBar } from '@/components/ui';
import { PrototypeNote } from '@/components/common';
import { HubBanner } from '@/components/account/HubBanner';
import { dateLocale } from '@/i18n';
import { cn } from '@/lib/cn';

export default function MembershipPage() {
  const { t } = useTranslation();
  const profile = useDevoteeAuthStore((s) => s.profile)!;
  const changeTier = useDevoteeAuthStore((s) => s.changeTier);
  const localised = useLocalisedField();
  const { language } = useLanguage();

  const [pending, setPending] = useState<MembershipTier | null>(null);
  const [processing, setProcessing] = useState(false);

  const current = profile.membership;
  const currentPlan = planFor(current.tier);
  const pendingPlan = pending ? planFor(pending) : null;
  const mealsLeft = Math.max(0, current.mealCreditsTotal - current.mealCreditsUsed);

  async function confirmChange() {
    if (!pending) return;
    setProcessing(true);
    await new Promise((r) => setTimeout(r, 1400));
    changeTier(pending);
    setProcessing(false);
    setPending(null);
    toast.success(t('account.tierChanged', { name: planFor(pending).name }));
  }

  return (
    <div className="space-y-7 pb-8">
      <HubBanner
        eyebrow={t('hub.nav.membership')}
        title={t('account.allPlans')}
        subtitle={t('account.allPlansBlurb')}
        backTo="/account"
        backLabel={t('hub.nav.dashboard')}
      />

      {/* ------------------------------ 1. Digital Pass + Credits Split */}
      <section className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        {/* Digital Temple Membership Card */}
        <div className="relative overflow-hidden rounded-3xl border border-[#D99628]/40 bg-gradient-to-br from-[#0F3F31] via-[#0B2F25] to-[#072019] p-6 text-white shadow-[0_18px_40px_-18px_rgba(11,47,37,0.6)]">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(240,190,96,0.2) 0%, transparent 70%)',
            }}
          />

          <div className="relative z-10 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F0BE60]">
                {localised(TEMPLE, 'name')}
              </p>
              <h2 className="omg-heading mt-1 flex items-center gap-2 text-2xl font-bold text-white">
                <Crown className="h-5 w-5 text-[#F0BE60]" aria-hidden />
                {localised(currentPlan, 'name')}
              </h2>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-white/75">
                {localised(currentPlan, 'tagline')}
              </p>
            </div>

            <Badge
              tone={
                current.status === 'expired'
                  ? 'crimson'
                  : current.status === 'expiring'
                    ? 'saffron'
                    : 'gold'
              }
            >
              {t(`account.membershipStatus.${current.status}`)}
            </Badge>
          </div>

          <dl className="relative z-10 mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-white/10 bg-white/10 p-4 text-xs backdrop-blur-sm sm:grid-cols-3">
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-white/60">
                {t('account.devoteeId')}
              </dt>
              <dd className="code mt-1 font-bold text-[#F0BE60]">{profile.devoteeId}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-white/60">
                {t('account.memberSince')}
              </dt>
              <dd className="num mt-1 font-bold text-white">
                {current.startedOn.toLocaleDateString(dateLocale, {
                  month: 'short',
                  year: 'numeric',
                })}
              </dd>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-white/60">
                {t('account.renewal')}
              </dt>
              <dd className="num mt-1 font-bold text-white">
                {current.renewsOn
                  ? current.renewsOn.toLocaleDateString(dateLocale, {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })
                  : current.tier === 'life'
                    ? t('account.neverRenews')
                    : 'Free forever'}
              </dd>
            </div>
          </dl>
        </div>

        {/* Active Benefits & Meal Credits Summary */}
        <div className="flex flex-col justify-between rounded-3xl border border-[#E8E2D5] bg-white p-6 shadow-xs">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C48437]">
              Active Perks & Credits
            </p>
            <h3 className="omg-heading mt-1 text-lg font-bold text-[#0B2F25]">
              What your current plan includes
            </h3>

            {current.mealCreditsTotal > 0 ? (
              <div className="mt-4 rounded-2xl border border-[#E8E2D5] bg-[#FAF6F0] p-4">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-bold text-[#0B2F25]">
                    <UtensilsCrossed className="h-3.5 w-3.5 text-[#C48437]" aria-hidden />
                    {t('account.mealCredits')}
                  </span>
                  <span className="num font-extrabold text-[#165B43]">
                    {mealsLeft} remaining
                  </span>
                </div>
                <ProgressBar
                  value={current.mealCreditsUsed}
                  max={current.mealCreditsTotal}
                  label={t('account.mealCredits')}
                />
                <p className="mt-2 text-[11px] text-[#756E65]">
                  Used {current.mealCreditsUsed} of {current.mealCreditsTotal} annual Annadanam meal passes.
                </p>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-dashed border-[#E8E2D5] bg-[#FAF6F0]/60 p-4 text-xs text-[#756E65]">
                Upgrade to any paid tier to unlock annual Annadanam meal credits and priority queue perks.
              </div>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
            <div className="flex items-center gap-2 rounded-xl border border-[#E8E2D5] bg-[#FAF6F0]/60 px-3 py-2.5">
              <Sparkles
                className={cn(
                  'h-4 w-4 shrink-0',
                  currentPlan.priorityDarshan ? 'text-[#C48437]' : 'text-slate-300',
                )}
                aria-hidden
              />
              <div>
                <p className="font-bold text-[#0B2F25]">{t('account.perkPriority')}</p>
                <p className="text-[11px] text-[#756E65]">
                  {currentPlan.priorityDarshan ? 'Included' : 'Not included'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-[#E8E2D5] bg-[#FAF6F0]/60 px-3 py-2.5">
              <ParkingCircle
                className={cn(
                  'h-4 w-4 shrink-0',
                  currentPlan.freeParking ? 'text-[#165B43]' : 'text-slate-300',
                )}
                aria-hidden
              />
              <div>
                <p className="font-bold text-[#0B2F25]">{t('account.perkParking')}</p>
                <p className="text-[11px] text-[#756E65]">
                  {currentPlan.freeParking ? 'Included' : 'Standard rate'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------- 2. Choose Your Plan */}
      <section className="space-y-4">
        <div>
          <h2 className="omg-heading text-xl font-bold text-[#0B2F25]">
            Choose a Membership Plan
          </h2>
          <p className="mt-1 text-xs text-[#756E65]">
            Switch or upgrade anytime. Every paid plan directly supports daily Annadanam and hill shrine upkeep.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {MEMBERSHIP_PLANS.map((plan, index) => {
            const isCurrent = plan.tier === current.tier;
            const isUpgrade =
              index > MEMBERSHIP_PLANS.findIndex((p) => p.tier === current.tier);
            const isRecommended = index === 2;

            return (
              <div
                key={plan.tier}
                className={cn(
                  'relative flex flex-col rounded-3xl border bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md',
                  isCurrent
                    ? 'border-2 border-[#C48437] ring-2 ring-[#C48437]/20'
                    : isRecommended
                      ? 'border-[#0B2F25]/45'
                      : 'border-[#E8E2D5]',
                )}
              >
                <div className="mb-3 flex min-h-6 items-center justify-between gap-2">
                  {isCurrent ? (
                    <span className="rounded-full bg-[#C48437] px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      {t('account.yourPlan')}
                    </span>
                  ) : isRecommended ? (
                    <span className="rounded-full bg-[#0B2F25] px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F0BE60]">
                      Popular Choice
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#756E65]">
                      Tier {index + 1}
                    </span>
                  )}
                </div>

                <h3 className="omg-heading text-lg font-bold text-[#0B2F25]">
                  {localised(plan, 'name')}
                </h3>

                <p className="mt-2 flex items-baseline gap-1.5">
                  <span className="omg-heading num text-3xl font-extrabold text-[#0B2F25]">
                    {plan.price === 0 ? t('account.free') : formatINR(plan.price)}
                  </span>
                  {plan.cadence !== 'free' && (
                    <span className="text-xs font-medium text-[#756E65]">
                      {t(`account.cadence.${plan.cadence}`)}
                    </span>
                  )}
                </p>

                <p className="mt-2 text-xs leading-relaxed text-[#756E65]">
                  {localised(plan, 'tagline')}
                </p>

                <div className="my-4 border-t border-[#E8E2D5] pt-4">
                  <p className="mb-2.5 text-[10px] font-bold uppercase tracking-wider text-[#C48437]">
                    Included Benefits
                  </p>
                  <ul className="space-y-2">
                    {localisedBenefits(plan, language).map((benefit) => (
                      <li
                        key={benefit}
                        className="flex items-start gap-2 text-xs leading-snug text-[#1D212B]"
                      >
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16834A]"
                          aria-hidden
                        />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-auto space-y-3 pt-2">
                  <div className="flex flex-wrap gap-1.5">
                    {plan.mealCredits > 0 && (
                      <Badge tone="gold" icon={<UtensilsCrossed className="h-3 w-3" />}>
                        {plan.mealCredits} meals/yr
                      </Badge>
                    )}
                    {plan.priorityDarshan && (
                      <Badge tone="green" icon={<Sparkles className="h-3 w-3" />}>
                        {t('account.perkPriority')}
                      </Badge>
                    )}
                    {plan.freeParking && (
                      <Badge tone="neutral" icon={<ParkingCircle className="h-3 w-3" />}>
                        {t('account.perkParking')}
                      </Badge>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={isCurrent}
                    onClick={() => setPending(plan.tier)}
                    className={cn(
                      'h-10 w-full rounded-full px-4 text-xs font-bold transition-all disabled:cursor-not-allowed',
                      isCurrent
                        ? 'border border-[#E8E2D5] bg-[#FAF6F0] text-[#756E65]'
                        : isUpgrade
                          ? 'bg-[#0B2F25] text-white shadow-sm hover:bg-[#0D3B2E]'
                          : 'border border-[#E8E2D5] bg-white text-[#0B2F25] hover:border-[#C48437]',
                    )}
                  >
                    {isCurrent
                      ? t('account.currentPlan')
                      : isUpgrade
                        ? t('account.upgradeTo', { name: localised(plan, 'name') })
                        : t('account.switchTo', { name: localised(plan, 'name') })}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* -------------------------------- 3. Simple Comparison Table */}
      <section className="overflow-hidden rounded-3xl border border-[#E8E2D5] bg-white shadow-xs">
        <div className="border-b border-[#E8E2D5] bg-[#FAF6F0]/70 px-6 py-4">
          <h2 className="omg-heading text-base font-bold text-[#0B2F25]">
            Compare Plans at a Glance
          </h2>
          <p className="mt-0.5 text-xs text-[#756E65]">
            Quick side-by-side summary of pricing, Annadanam meal passes, and temple privileges.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#E8E2D5] text-[#756E65]">
                <th className="px-6 py-3.5 font-semibold">Feature</th>
                {MEMBERSHIP_PLANS.map((plan) => (
                  <th
                    key={plan.tier}
                    className={cn(
                      'px-4 py-3.5 font-bold',
                      plan.tier === current.tier ? 'text-[#C48437]' : 'text-[#0B2F25]',
                    )}
                  >
                    {localised(plan, 'name')}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E2D5]/70">
              <tr>
                <td className="px-6 py-3 font-medium text-[#1D212B]">Contribution</td>
                {MEMBERSHIP_PLANS.map((plan) => (
                  <td key={plan.tier} className="px-4 py-3 num font-bold text-[#0B2F25]">
                    {plan.price === 0 ? t('account.free') : formatINR(plan.price)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-6 py-3 font-medium text-[#1D212B]">
                  {t('account.mealCredits')}
                </td>
                {MEMBERSHIP_PLANS.map((plan) => (
                  <td key={plan.tier} className="px-4 py-3 num text-[#1D212B]">
                    {plan.mealCredits > 0 ? `${plan.mealCredits} / yr` : '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-6 py-3 font-medium text-[#1D212B]">
                  {t('account.perkPriority')}
                </td>
                {MEMBERSHIP_PLANS.map((plan) => (
                  <td key={plan.tier} className="px-4 py-3">
                    {plan.priorityDarshan ? (
                      <Check className="h-4 w-4 text-[#16834A]" aria-label="Included" />
                    ) : (
                      <Minus className="h-4 w-4 text-slate-300" aria-label="Not included" />
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-6 py-3 font-medium text-[#1D212B]">
                  {t('account.perkParking')}
                </td>
                {MEMBERSHIP_PLANS.map((plan) => (
                  <td key={plan.tier} className="px-4 py-3">
                    {plan.freeParking ? (
                      <Check className="h-4 w-4 text-[#16834A]" aria-label="Included" />
                    ) : (
                      <Minus className="h-4 w-4 text-slate-300" aria-label="Not included" />
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <PrototypeNote />

      <Modal
        open={pending !== null}
        onClose={() => !processing && setPending(null)}
        title={t('account.confirmChange')}
      >
        {pendingPlan && (
          <div className="space-y-5">
            <p className="text-sm leading-relaxed text-[#756E65]">
              {t('account.confirmChangeBody', { name: localised(pendingPlan, 'name') })}
            </p>

            <dl className="space-y-2.5 rounded-xl border border-[#E8E2D5] bg-[#FAF6F0] p-4 text-sm">
              <Row label={t('account.plan')} value={localised(pendingPlan, 'name')} />
              <Row
                label={t('account.amount')}
                value={pendingPlan.price === 0 ? t('account.free') : formatINR(pendingPlan.price)}
              />
              <Row
                label={t('account.billing')}
                value={t(`account.cadence.${pendingPlan.cadence}`)}
              />
              {pendingPlan.mealCredits > 0 && (
                <Row
                  label={t('account.mealCredits')}
                  value={t('account.mealsPerYear', { count: pendingPlan.mealCredits })}
                />
              )}
            </dl>

            <div className="flex gap-3">
              <Button
                variant="outline"
                fullWidth
                disabled={processing}
                onClick={() => setPending(null)}
              >
                {t('common.cancel')}
              </Button>
              <Button
                variant="secondary"
                fullWidth
                loading={processing}
                leftIcon={processing ? <Loader2 className="h-4 w-4 animate-spin" /> : undefined}
                onClick={confirmChange}
              >
                {processing ? t('account.processing') : t('account.confirmPay')}
              </Button>
            </div>

            <p className="flex items-center justify-center gap-1.5 text-center text-2xs text-[#756E65]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#165B43]" aria-hidden />
              {t('account.simulatedPayment')}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}

function localisedBenefits(
  plan: (typeof MEMBERSHIP_PLANS)[number],
  language: Language,
): string[] {
  if (language === 'ta') return plan.benefitsTA;
  if (language === 'hi') return plan.benefitsHI;
  return plan.benefits;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-[#756E65]">{label}</dt>
      <dd className="font-semibold text-[#0B2F25]">{value}</dd>
    </div>
  );
}
