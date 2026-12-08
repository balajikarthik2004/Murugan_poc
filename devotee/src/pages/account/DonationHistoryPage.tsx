import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Download, FileText, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { activityFor, formatINR, formatINRCompact } from '@shared/index';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { useLocalisedField } from '@/hooks';
import { Badge, Button, EmptyState } from '@/components/ui';
import { HubBanner } from '@/components/account/HubBanner';
import { dateLocale } from '@/i18n';

export default function DonationHistoryPage() {
  const { t } = useTranslation();
  const profile = useDevoteeAuthStore((s) => s.profile)!;
  const localised = useLocalisedField();

  const donations = useMemo(
    () =>
      activityFor(profile.devoteeId).filter(
        (a) => a.kind === 'donation' || a.kind === 'annadanam',
      ),
    [profile.devoteeId],
  );

  const byFinancialYear = useMemo(() => {
    const map = new Map<string, { label: string; total: number; count: number }>();
    for (const d of donations) {
      const y = d.at.getMonth() >= 3 ? d.at.getFullYear() : d.at.getFullYear() - 1;
      const label = `${y}–${String(y + 1).slice(2)}`;
      const row = map.get(label) ?? { label, total: 0, count: 0 };
      row.total += d.amount ?? 0;
      row.count += 1;
      map.set(label, row);
    }
    return [...map.values()].sort((a, b) => b.label.localeCompare(a.label));
  }, [donations]);

  const lifetime = donations.reduce((sum, d) => sum + (d.amount ?? 0), 0);

  return (
    <div className="space-y-6">
      <HubBanner
        variant="dark"
        eyebrow={t('hub.give.receipts')}
        title={t('account.allDonations')}
        subtitle={t('account.eligible80GBody')}
        backTo="/account/donations"
        backLabel={t('hub.nav.give')}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-[19px] bg-[#0B2F25] p-5 text-white shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F0BE60]">
            {t('account.lifetimeGiving')}
          </p>
          <p className="omg-heading mt-2 text-3xl font-extrabold text-white">
            {formatINRCompact(lifetime)}
          </p>
          <p className="mt-1.5 text-xs text-white/70">
            {t('account.acrossDonations', { count: donations.length })}
          </p>
        </div>

        <div className="omg-card p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C48437]">
            {t('account.taxDeduction')}
          </p>
          <p className="omg-heading mt-2 flex items-center gap-2 text-lg font-bold text-[#0B2F25]">
            <ShieldCheck className="h-5 w-5 text-[#16834A]" aria-hidden />
            {t('account.eligible80G')}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-[#756E65]">{t('account.eligible80GBody')}</p>
          {!profile.panNumber && (
            <Link
              to="/account/profile"
              className="mt-3 inline-flex items-center rounded-full border border-[#E8E2D5] bg-[#FAF6F0] px-3.5 py-1.5 text-xs font-bold text-[#0B2F25] hover:border-[#C48437]"
            >
              {t('account.addPan')}
            </Link>
          )}
        </div>
      </div>

      <section className="omg-card p-5">
        <h2 className="omg-heading mb-1 text-base font-bold text-[#0B2F25]">
          {t('account.byFinancialYear')}
        </h2>
        <p className="mb-4 text-xs text-[#756E65]">{t('account.fyNote')}</p>

        {byFinancialYear.length === 0 ? (
          <EmptyState title={t('account.noDonations')} body={t('account.noDonationsBody')} />
        ) : (
          <ul className="divide-y divide-[#E8E2D5]">
            {byFinancialYear.map((fy) => (
              <li key={fy.label} className="flex items-center gap-4 py-3.5 first:pt-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF8EB] num text-xs font-bold text-[#C48437]">
                  FY
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-[#0B2F25]">{fy.label}</span>
                  <span className="block text-xs text-[#756E65]">
                    {t('account.donationCount', { count: fy.count })}
                  </span>
                </span>
                <span className="shrink-0 num text-sm font-bold text-[#0B2F25]">
                  {formatINR(fy.total)}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  leftIcon={<FileText className="h-3.5 w-3.5" />}
                  onClick={() => toast.info(t('account.receiptSimulated'))}
                >
                  <span className="hidden sm:inline">80G</span>
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="omg-card p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="omg-heading text-base font-bold text-[#0B2F25]">
            {t('account.allDonations')}
          </h2>
          <Button
            size="sm"
            variant="outline"
            leftIcon={<Download className="h-3.5 w-3.5" />}
            onClick={() => toast.info(t('account.receiptSimulated'))}
          >
            {t('account.exportCsv')}
          </Button>
        </div>

        {donations.length === 0 ? (
          <EmptyState title={t('account.noDonations')} body={t('account.noDonationsBody')} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E8E2D5] text-left">
                  <th scope="col" className="pb-2.5 text-[10px] font-bold uppercase tracking-wider text-[#756E65]">
                    {t('account.colDate')}
                  </th>
                  <th scope="col" className="pb-2.5 text-[10px] font-bold uppercase tracking-wider text-[#756E65]">
                    {t('account.colPurpose')}
                  </th>
                  <th scope="col" className="pb-2.5 text-[10px] font-bold uppercase tracking-wider text-[#756E65]">
                    {t('account.colReceipt')}
                  </th>
                  <th scope="col" className="pb-2.5 text-right text-[10px] font-bold uppercase tracking-wider text-[#756E65]">
                    {t('account.colAmount')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {donations.map((d) => (
                  <tr key={d.id} className="border-b border-[#E8E2D5]/70 last:border-0">
                    <td className="py-3 text-xs text-[#756E65]">
                      {d.at.toLocaleDateString(dateLocale, {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3">
                      <span className="text-sm font-medium text-[#0B2F25]">{localised(d, 'title')}</span>
                      {d.kind === 'annadanam' && (
                        <Badge tone="saffron" className="ml-2">
                          {t('nav.annadanam')}
                        </Badge>
                      )}
                    </td>
                    <td className="py-3 code text-xs text-[#756E65]">{d.reference}</td>
                    <td className="py-3 text-right num text-sm font-bold text-[#0B2F25]">
                      {formatINR(d.amount ?? 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
