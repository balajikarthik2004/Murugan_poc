import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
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
import { Badge, Button, Card, Modal, ProgressBar } from '@/components/ui';
import { PrototypeNote } from '@/components/common';
import { dateLocale } from '@/i18n';
import { cn } from '@/lib/cn';

/** Membership tiers, current status, and a simulated upgrade flow. */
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
    // Simulated payment — never integrate a real gateway in the prototype.
    await new Promise((r) => setTimeout(r, 1600));
    changeTier(pending);
    setProcessing(false);
    setPending(null);
    toast.success(t('account.tierChanged', { name: planFor(pending).name }));
  }

  return (
    <div className="space-y-6">
      {/* ------------------------------------------------- Current status */}
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="eyebrow">{t('account.currentPlan')}</p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-temple-deep">
              {localised(currentPlan, 'name')}
            </h2>
            <p className="mt-1.5 max-w-md text-sm leading-relaxed text-ink-soft">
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

        <dl className="mt-6 grid gap-4 border-t border-line pt-5 sm:grid-cols-3">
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
          <div className="mt-5 rounded-xl border border-line bg-ivory-lo p-4">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-ink-soft">
                <UtensilsCrossed className="h-3.5 w-3.5 text-temple-gold-700" aria-hidden />
                {t('account.mealCredits')}
              </span>
              <span className="font-mono font-semibold text-temple-deep">
                {current.mealCreditsUsed}/{current.mealCreditsTotal}
              </span>
            </div>
            <ProgressBar
              value={current.mealCreditsUsed}
              max={current.mealCreditsTotal}
              label={t('account.mealCredits')}
            />
            <p className="mt-2 text-2xs text-ink-mute">{t('account.mealCreditsNote')}</p>
          </div>
        )}
      </Card>

      {/* ----------------------------------------------------------- Plans */}
      <section>
        <h2 className="font-display text-xl font-semibold text-temple-deep">
          {t('account.allPlans')}
        </h2>
        <p className="mt-1 text-sm text-ink-mute">{t('account.allPlansBlurb')}</p>

        <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {MEMBERSHIP_PLANS.map((plan, index) => {
            const isCurrent = plan.tier === current.tier;
            const isUpgrade =
              MEMBERSHIP_PLANS.findIndex((p) => p.tier === plan.tier) >
              MEMBERSHIP_PLANS.findIndex((p) => p.tier === current.tier);

            return (
              <motion.div
                key={plan.tier}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06 }}
                className={cn(
                  'card flex flex-col p-5',
                  isCurrent && 'border-temple-gold ring-2 ring-temple-gold/30',
                )}
              >
                {isCurrent && (
                  <Badge tone="gold" className="mb-3 self-start">
                    {t('account.yourPlan')}
                  </Badge>
                )}

                <h3 className="font-display text-lg font-semibold text-temple-deep">
                  {localised(plan, 'name')}
                </h3>

                <p className="mt-2 flex items-baseline gap-1">
                  <span className="font-display text-2xl font-bold text-temple-deep">
                    {plan.price === 0 ? t('account.free') : formatINR(plan.price)}
                  </span>
                  {plan.cadence !== 'free' && (
                    <span className="text-xs text-ink-mute">
                      {t(`account.cadence.${plan.cadence}`)}
                    </span>
                  )}
                </p>

                <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                  {localised(plan, 'tagline')}
                </p>

                <ul className="mt-4 flex-1 space-y-2">
                  {localisedBenefits(plan, language).map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2 text-xs leading-relaxed text-ink-soft">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-temple-green" aria-hidden />
                      {benefit}
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-line pt-3">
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

                <Button
                  variant={isUpgrade ? 'secondary' : 'outline'}
                  size="sm"
                  fullWidth
                  className="mt-4"
                  disabled={isCurrent}
                  onClick={() => setPending(plan.tier)}
                >
                  {isCurrent
                    ? t('account.currentPlan')
                    : isUpgrade
                      ? t('account.upgradeTo', { name: localised(plan, 'name') })
                      : t('account.switchTo', { name: localised(plan, 'name') })}
                </Button>
              </motion.div>
            );
          })}
        </div>

        <PrototypeNote className="mt-6" />
      </section>

      {/* -------------------------------------------------- Confirm modal */}
      <Modal
        open={pending !== null}
        onClose={() => !processing && setPending(null)}
        title={t('account.confirmChange')}
      >
        {pendingPlan && (
          <div className="space-y-5">
            <p className="text-sm leading-relaxed text-ink-soft">
              {t('account.confirmChangeBody', { name: localised(pendingPlan, 'name') })}
            </p>

            <dl className="space-y-2.5 rounded-xl border border-line bg-ivory-lo p-4 text-sm">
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

            <p className="text-center text-2xs text-ink-mute">{t('account.simulatedPayment')}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}

/** Benefits are three parallel arrays, so `useLocalisedField` does not apply. */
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
      <dt className="text-2xs font-bold uppercase tracking-wider text-ink-mute">{label}</dt>
      <dd className={cn('mt-1 text-sm font-semibold text-ink', mono && 'font-mono')}>{value}</dd>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-ink-mute">{label}</dt>
      <dd className="font-semibold text-ink">{value}</dd>
    </div>
  );
}
