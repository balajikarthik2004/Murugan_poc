import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Check, Loader2, ParkingCircle, Sparkles, UtensilsCrossed } from 'lucide-react';
import {
  MEMBERSHIP_PLANS,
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

  async function confirmChange() {
    if (!pending) return;
    setProcessing(true);
    await new Promise((r) => setTimeout(r, 1600));
    changeTier(pending);
    setProcessing(false);
    setPending(null);
    toast.success(t('account.tierChanged', { name: planFor(pending).name }));
  }

  return (
    <div className="space-y-6">
      <HubBanner
        eyebrow={t('hub.nav.membership')}
        title={t('account.allPlans')}
        subtitle={t('account.allPlansBlurb')}
        backTo="/account"
        backLabel={t('hub.nav.dashboard')}
      >
        {/* omg-devi 3-step gold pill stepper */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { n: 1, label: t('account.currentPlan'), active: !pending },
            { n: 2, label: t('account.allPlans'), active: pending !== null && !processing },
            { n: 3, label: t('account.confirmPay'), active: processing },
          ].map((step) => (
            <span
              key={step.n}
              className={cn(
                'inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold',
                step.active
                  ? 'bg-[#C48437] text-white shadow-xs'
                  : 'border border-[#E8E2D5] bg-white text-[#756E65]',
              )}
            >
              <span
                className={cn(
                  'grid h-4 w-4 place-items-center rounded-full text-[10px]',
                  step.active ? 'bg-white/25 text-white' : 'bg-[#FAF6F0] text-[#0B2F25]',
                )}
              >
                {step.n}
              </span>
              {step.label}
            </span>
          ))}
        </div>
      </HubBanner>

      {/* ------------------------------------------------- Current status */}
      <section className="omg-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C48437]">
              {t('account.currentPlan')}
            </p>
            <h2 className="omg-heading mt-1 text-xl font-bold text-[#0B2F25]">
              {localised(currentPlan, 'name')}
            </h2>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-[#756E65]">
              {localised(currentPlan, 'tagline')}
            </p>
          </div>
          <Badge
            tone={
              current.status === 'expired'
                ? 'crimson'
                : current.status === 'expiring'
                  ? 'saffron'
                  : current.status === 'active'
                    ? 'green'
                    : 'neutral'
            }
          >
            {t(`account.membershipStatus.${current.status}`)}
          </Badge>
        </div>

        <dl className="mt-5 grid gap-4 border-t border-[#E8E2D5] pt-4 sm:grid-cols-3">
          <Fact
            label={t('account.memberSince')}
            value={current.startedOn.toLocaleDateString(dateLocale, {
              month: 'long',
              year: 'numeric',
            })}
          />
          <Fact
            label={t('account.renewal')}
            value={
              current.renewsOn
                ? current.renewsOn.toLocaleDateString(dateLocale, {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })
                : current.tier === 'life'
                  ? t('account.neverRenews')
                  : '—'
            }
          />
          <Fact label={t('account.devoteeId')} value={profile.devoteeId} mono />
        </dl>

        {current.mealCreditsTotal > 0 && (
          <div className="mt-5 rounded-xl border border-[#E8E2D5] bg-[#FAF6F0] p-4">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-[#0B2F25]">
                <UtensilsCrossed className="h-3.5 w-3.5 text-[#C48437]" aria-hidden />
                {t('account.mealCredits')}
              </span>
              <span className="num font-bold text-[#0B2F25]">
                {current.mealCreditsUsed}/{current.mealCreditsTotal}
              </span>
            </div>
            <ProgressBar
              value={current.mealCreditsUsed}
              max={current.mealCreditsTotal}
              label={t('account.mealCredits')}
            />
            <p className="mt-2 text-[11px] text-[#756E65]">{t('account.mealCreditsNote')}</p>
          </div>
        )}
      </section>

      {/* ----------------------------------------------------------- Plans */}
      <section>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {MEMBERSHIP_PLANS.map((plan) => {
            const isCurrent = plan.tier === current.tier;
            const isUpgrade =
              MEMBERSHIP_PLANS.findIndex((p) => p.tier === plan.tier) >
              MEMBERSHIP_PLANS.findIndex((p) => p.tier === current.tier);

            return (
              <div
                key={plan.tier}
                className={cn(
                  'omg-card flex flex-col p-5 transition-all',
                  isCurrent && 'border-[#C48437] ring-2 ring-[#C48437]/30',
                )}
              >
                {isCurrent && (
                  <span className="mb-3 self-start rounded-full bg-[#C48437] px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    {t('account.yourPlan')}
                  </span>
                )}

                <h3 className="omg-heading text-base font-bold text-[#0B2F25]">
                  {localised(plan, 'name')}
                </h3>

                <p className="mt-2 flex items-baseline gap-1">
                  <span className="omg-heading text-2xl font-extrabold text-[#0B2F25]">
                    {plan.price === 0 ? t('account.free') : formatINR(plan.price)}
                  </span>
                  {plan.cadence !== 'free' && (
                    <span className="text-xs text-[#756E65]">
                      {t(`account.cadence.${plan.cadence}`)}
                    </span>
                  )}
                </p>

                <p className="mt-2.5 text-xs leading-relaxed text-[#756E65]">
                  {localised(plan, 'tagline')}
                </p>

                <ul className="mt-4 flex-1 space-y-2">
                  {localisedBenefits(plan, language).map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2 text-xs leading-relaxed text-[#1D212B]">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16834A]" aria-hidden />
                      {benefit}
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#E8E2D5] pt-3">
                  {plan.priorityDarshan && (
                    <Badge tone="neutral" icon={<Sparkles className="h-3 w-3" />}>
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
                    'mt-4 w-full rounded-full px-4 py-2 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50',
                    isCurrent
                      ? 'border border-[#E8E2D5] bg-[#FAF6F0] text-[#756E65]'
                      : isUpgrade
                        ? 'bg-[#0B2F25] text-white hover:bg-[#0D3B2E]'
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
            );
          })}
        </div>

        <PrototypeNote className="mt-6" />
      </section>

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

            <p className="text-center text-2xs text-[#756E65]">{t('account.simulatedPayment')}</p>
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

function Fact({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-[10px] font-bold uppercase tracking-wider text-[#756E65]">{label}</dt>
      <dd className={cn('num mt-1 text-sm font-bold text-[#0B2F25]', mono && 'code')}>{value}</dd>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-[#756E65]">{label}</dt>
      <dd className="font-semibold text-[#0B2F25]">{value}</dd>
    </div>
  );
}
