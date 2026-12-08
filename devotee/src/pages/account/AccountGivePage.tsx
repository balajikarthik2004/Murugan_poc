import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowRight, Check, Download, HandCoins, Receipt, RotateCcw, ShieldCheck } from 'lucide-react';
import {
  DONATION_CAUSES,
  DONATION_PRESETS,
  activityFor,
  formatINR,
  formatINRCompact,
  type Donation,
  type DonationType,
} from '@shared/index';
import { submitDonation } from '@/lib/services';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { useBookingStore } from '@/store/bookingStore';
import { useLocalisedField } from '@/hooks';
import { Badge, Input, ProgressBar } from '@/components/ui';
import { HubBanner } from '@/components/account/HubBanner';
import { dateLocale } from '@/i18n';
import { cn } from '@/lib/cn';

const EIGHTY_G_FLOOR = 500;

export default function AccountGivePage() {
  const { t } = useTranslation();
  const profile = useDevoteeAuthStore((s) => s.profile)!;
  const setDonation = useBookingStore((s) => s.setDonation);
  const localised = useLocalisedField();

  const [cause, setCause] = useState<(typeof DONATION_CAUSES)[number]>(DONATION_CAUSES[0]);
  const [amount, setAmount] = useState(DONATION_PRESETS[2]);
  const [custom, setCustom] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Donation | null>(null);

  const history = useMemo(
    () => activityFor(profile.devoteeId).filter((a) => a.kind === 'donation'),
    [profile.devoteeId],
  );
  const totalGiven = useMemo(
    () => history.reduce((sum, a) => sum + (a.amount ?? 0), 0),
    [history],
  );

  const effective = custom ? Math.max(0, Number(custom) || 0) : amount;

  async function offer(event: React.FormEvent) {
    event.preventDefault();
    if (effective <= 0) return;
    setBusy(true);
    try {
      const donation = await submitDonation({
        donorName: profile.name,
        phone: profile.phone,
        email: profile.email,
        amount: effective,
        type: cause.id as DonationType,
        paymentMethod: 'upi',
        is80G: effective >= EIGHTY_G_FLOOR,
        panNumber: profile.panNumber,
      });
      setDonation(donation);
      setDone(donation);
      toast.success(t('hub.give.thanks'));
    } catch {
      toast.error(t('offering.failed'));
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="space-y-6">
        <HubBanner
          eyebrow={t('hub.nav.give')}
          title={t('hub.give.thanks')}
          subtitle={t('hub.give.thanksBody')}
          backTo="/account"
          backLabel={t('hub.nav.dashboard')}
        />
        <div className="mx-auto max-w-xl">
          <div className="omg-card p-6 text-center sm:p-8">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
              <Check className="h-6 w-6" aria-hidden />
            </span>
            <h2 className="omg-heading mt-4 text-xl font-bold text-[#0B2F25]">
              {t('hub.give.thanks')}
            </h2>
            <p className="mt-2 text-sm text-[#756E65]">{t('hub.give.thanksBody')}</p>

            <p className="omg-heading mt-5 text-3xl font-extrabold text-[#0B2F25]">
              {formatINR(done.amount)}
            </p>

            <dl className="mt-5 space-y-2.5 rounded-2xl bg-[#FAF6F0] p-4 text-start text-sm">
              <Row label={t('hub.give.cause')} value={localised(cause, 'name')} />
              <Row label={t('donate.receiptNo')} value={done.receiptNumber} mono />
              <Row
                label={t('common.today')}
                value={done.date.toLocaleDateString(dateLocale, {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              />
              {done.is80G && <Row label="80G" value={t('common.confirm')} />}
            </dl>

            <p className="mt-4 text-xs text-[#756E65]">{t('offering.donateComplete')}</p>

            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-full border border-[#E8E2D5] bg-white px-5 py-2.5 text-sm font-semibold text-[#0B2F25] hover:border-[#C48437]"
              >
                <Download className="h-4 w-4" aria-hidden />
                {t('donate.downloadReceipt')}
              </button>
              <button
                type="button"
                onClick={() => setDone(null)}
                className="inline-flex items-center gap-2 rounded-full bg-[#0B2F25] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0D3B2E]"
              >
                <RotateCcw className="h-4 w-4 text-[#F0BE60]" aria-hidden />
                {t('hub.give.again')}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <HubBanner
        eyebrow={t('hub.nav.give')}
        title={t('hub.give.title')}
        subtitle={t('hub.give.sub')}
        backTo="/account"
        backLabel={t('hub.nav.dashboard')}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          {/* ------------------------------------------------ Choose a cause */}
          <section className="omg-card p-5">
            <h2 className="omg-heading mb-4 text-base font-bold text-[#0B2F25]">
              {t('donate.chooseCause')}
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {DONATION_CAUSES.map((item) => {
                const selected = cause.id === item.id;
                const pct = item.goal ? Math.round((item.raised / item.goal) * 100) : 0;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setCause(item)}
                      aria-pressed={selected}
                      className={cn(
                        'relative flex h-full w-full flex-col items-start rounded-2xl border p-4 text-start transition-all',
                        selected
                          ? 'border-[#0B2F25] bg-[#FAF6F0] ring-1 ring-[#0B2F25]'
                          : 'border-[#E8E2D5] bg-white hover:-translate-y-0.5 hover:border-[#C48437]',
                      )}
                    >
                      <span className="flex w-full items-center justify-between gap-2">
                        <span className="omg-heading text-sm font-bold text-[#0B2F25]">
                          {localised(item, 'name')}
                        </span>
                        {selected && (
                          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#0B2F25] text-white">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </span>
                      <span className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#756E65]">
                        {localised(item, 'description')}
                      </span>
                      {item.goal > 0 && (
                        <span className="mt-auto w-full pt-3">
                          <ProgressBar
                            value={item.raised}
                            max={item.goal}
                            tone={selected ? 'gold' : 'green'}
                            label={localised(item, 'name')}
                          />
                          <span className="mt-1.5 block num text-[11px] text-[#756E65]">
                            {formatINRCompact(item.raised)} ·{' '}
                            {t('hub.give.raised', { goal: formatINRCompact(item.goal) })} · {pct}%
                          </span>
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* ---------------------------------------------------- History */}
          <section className="omg-card p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="omg-heading text-base font-bold text-[#0B2F25]">
                {t('hub.give.history')}
              </h2>
              <div className="flex items-center gap-2.5">
                <Badge tone="gold">{formatINR(totalGiven)}</Badge>
                <Link
                  to="/account/receipts"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#C48437] hover:text-[#0B2F25]"
                >
                  {t('hub.give.receipts')}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </div>
            </div>

            {history.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#E8E2D5] px-4 py-8 text-center text-sm text-[#756E65]">
                {t('hub.give.noneYet')}
              </p>
            ) : (
              <ul className="divide-y divide-[#E8E2D5]">
                {history.slice(0, 10).map((item) => (
                  <li key={item.id} className="flex items-center gap-3 py-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#FFF8EB] text-[#C48437]">
                      <Receipt className="h-4 w-4" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-[#0B2F25]">
                        {localised(item, 'title')}
                      </span>
                      <span className="block num text-[11px] text-[#756E65]">
                        {item.at.toLocaleDateString(dateLocale, {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </span>
                    <span className="shrink-0 num text-sm font-bold text-[#0B2F25]">
                      {formatINR(item.amount ?? 0)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* --------------------------------------------------- Sticky checkout rail */}
        <div>
          <form onSubmit={offer} className="omg-card sticky top-6 space-y-4 p-5">
            <div className="flex items-center gap-2.5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#0B2F25] text-[#F0BE60]">
                <HandCoins className="h-5 w-5" aria-hidden />
              </span>
              <h2 className="omg-heading text-base font-bold text-[#0B2F25]">
                {t('hub.give.quick')}
              </h2>
            </div>

            <div className="rounded-xl border border-[#E8E2D5] bg-[#FAF6F0] p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#C48437]">
                {t('hub.give.cause')}
              </p>
              <p className="omg-heading mt-0.5 text-sm font-bold text-[#0B2F25]">
                {localised(cause, 'name')}
              </p>
            </div>

            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#756E65]">
                {t('donate.chooseAmount')}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {DONATION_PRESETS.slice(0, 6).map((preset) => {
                  const active = !custom && amount === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setAmount(preset);
                        setCustom('');
                      }}
                      aria-pressed={active}
                      className={cn(
                        'relative rounded-xl border px-2 py-2.5 num text-sm font-bold transition-colors',
                        active
                          ? 'border-[#0B2F25] bg-[#0B2F25] text-white'
                          : 'border-[#E8E2D5] bg-white text-[#0B2F25] hover:border-[#C48437]',
                      )}
                    >
                      ₹{preset.toLocaleString('en-IN')}
                    </button>
                  );
                })}
              </div>
            </div>

            <Input
              label={t('donate.customAmount')}
              type="number"
              min={1}
              inputMode="numeric"
              value={custom}
              placeholder="₹"
              onChange={(e) => setCustom(e.target.value)}
            />

            <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm">
              <span className="font-medium text-emerald-900">{t('offering.total')}</span>
              <span className="num font-extrabold text-emerald-900">{formatINR(effective)}</span>
            </div>

            {effective >= EIGHTY_G_FLOOR && (
              <p className="flex items-start gap-2 rounded-xl bg-[#FFF8EB] p-3 text-xs leading-relaxed text-[#7A5218]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#C48437]" aria-hidden />
                {t('donate.taxNote')}
              </p>
            )}

            <button
              type="submit"
              disabled={effective <= 0 || busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0B2F25] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#0B2F25]/25 transition-colors hover:bg-[#0D3B2E] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? t('hub.give.offering') : t('hub.give.offer', { amount: formatINR(effective) })}
              <ArrowRight className="h-4 w-4 text-[#F0BE60]" aria-hidden />
            </button>

            <p className="text-center text-[11px] leading-relaxed text-[#756E65]">
              {t('offering.donateNotice')}
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-[#756E65]">{label}</dt>
      <dd className={cn('num text-end font-semibold text-[#0B2F25]', mono && 'code text-xs')}>
        {value}
      </dd>
    </div>
  );
}
