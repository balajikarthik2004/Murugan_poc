import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Download, FileText, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { activityFor, formatINR, formatINRCompact } from '@shared/index';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { useLocalisedField } from '@/hooks';
import { Badge, Button, ButtonLink, Card, CardTitle, EmptyState } from '@/components/ui';
import { dateLocale } from '@/i18n';

/**
 * Donation history with 80G receipts.
 *
 * 80G is the Indian income-tax deduction for charitable giving — devotees need
 * a per-financial-year statement, so the totals here are grouped by FY
 * (1 April – 31 March) rather than calendar year.
 */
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
      {/* --------------------------------------------------------- Totals */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="bg-green-gradient text-ivory">
          <p className="text-2xs font-bold uppercase tracking-eyebrow text-temple-gold-300">
            {t('account.lifetimeGiving')}
          </p>
          <p className="mt-2 font-display text-3xl font-bold">{formatINRCompact(lifetime)}</p>
          <p className="mt-1.5 text-xs text-ivory/65">
            {t('account.acrossDonations', { count: donations.length })}
          </p>
        </Card>

        <Card>
          <p className="eyebrow">{t('account.taxDeduction')}</p>
          <p className="mt-2 flex items-center gap-2 font-display text-xl font-semibold text-temple-deep">
            <ShieldCheck className="h-5 w-5 text-temple-green" aria-hidden />
            {t('account.eligible80G')}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-ink-soft">{t('account.eligible80GBody')}</p>
          {!profile.panNumber && (
            <ButtonLink to="/account/profile" variant="outline" size="sm" className="mt-3">
              {t('account.addPan')}
            </ButtonLink>
          )}
        </Card>
      </div>

      {/* ----------------------------------------- Financial-year summary */}
      <Card>
        <CardTitle className="mb-1">{t('account.byFinancialYear')}</CardTitle>
        <p className="mb-4 text-xs text-ink-mute">{t('account.fyNote')}</p>

        {byFinancialYear.length === 0 ? (
          <EmptyState title={t('account.noDonations')} body={t('account.noDonationsBody')} />
        ) : (
          <ul className="divide-y divide-line">
            {byFinancialYear.map((fy) => (
              <li key={fy.label} className="flex items-center gap-4 py-3.5 first:pt-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-temple-gold-100 font-mono text-2xs font-bold text-temple-gold-700">
                  FY
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-ink">{fy.label}</span>
                  <span className="block text-2xs text-ink-mute">
                    {t('account.donationCount', { count: fy.count })}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-sm font-semibold tabular text-temple-deep">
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
      </Card>

      {/* ------------------------------------------------- Every donation */}
      <Card>
        <div className="mb-4 flex items-center justify-between gap-3">
          <CardTitle>{t('account.allDonations')}</CardTitle>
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
                <tr className="border-b border-line text-left">
                  <th scope="col" className="pb-2.5 text-2xs font-bold uppercase tracking-wider text-ink-mute">
                    {t('account.colDate')}
                  </th>
                  <th scope="col" className="pb-2.5 text-2xs font-bold uppercase tracking-wider text-ink-mute">
                    {t('account.colPurpose')}
                  </th>
                  <th scope="col" className="pb-2.5 text-2xs font-bold uppercase tracking-wider text-ink-mute">
                    {t('account.colReceipt')}
                  </th>
                  <th scope="col" className="pb-2.5 text-right text-2xs font-bold uppercase tracking-wider text-ink-mute">
                    {t('account.colAmount')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {donations.map((d) => (
                  <tr key={d.id} className="border-b border-line/70 last:border-0">
                    <td className="py-3 text-xs text-ink-soft">
                      {d.at.toLocaleDateString(dateLocale, {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3">
                      <span className="text-sm text-ink">{localised(d, 'title')}</span>
                      {d.kind === 'annadanam' && (
                        <Badge tone="saffron" className="ml-2">
                          {t('nav.annadanam')}
                        </Badge>
                      )}
                    </td>
                    <td className="py-3 font-mono text-2xs text-ink-mute">{d.reference}</td>
                    <td className="py-3 text-right font-mono text-sm font-semibold tabular text-temple-deep">
                      {formatINR(d.amount ?? 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
