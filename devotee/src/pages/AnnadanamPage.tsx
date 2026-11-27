import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { HandHeart, Soup, UtensilsCrossed, Users } from 'lucide-react';
import { formatINR, formatNumber } from '@shared/index';
import { getAnnadanamSchedule, getAnnadanamToday, getTotalMealsServed } from '@/lib/services';
import { ButtonLink, Badge, Card, CardTitle, ProgressBar } from '@/components/ui';
import { LotusIcon, PageHeader, SectionTitle } from '@/components/common';
import { dateLocale } from '@/i18n';

export default function AnnadanamPage() {
  const { t } = useTranslation();
  const today = useMemo(() => getAnnadanamToday(), []);
  const schedule = useMemo(() => getAnnadanamSchedule(10), []);
  const totalMeals = useMemo(() => getTotalMealsServed(), []);



  return (
    <>
      <PageHeader title={t('annadanam.title')} subtitle={t('annadanam.subtitle')} />

      <div className="container-page space-y-10 py-8">
        {/* Today */}
        <section className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <Card className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <CardTitle>{t('annadanam.todayCount')}</CardTitle>
              <Badge tone="green" icon={<Soup className="h-3 w-3" />}>
                {new Date().toLocaleDateString(dateLocale, { day: 'numeric', month: 'long' })}
              </Badge>
            </div>

            <div className="flex items-end gap-3">
              <motion.span
                className="font-display text-5xl text-maroon"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                {formatNumber(today.servedMeals)}
              </motion.span>
              <span className="pb-2 text-sm text-slate">
                / {formatNumber(today.plannedMeals)} {t('annadanam.plannedToday')}
              </span>
            </div>

            <ProgressBar value={today.servedMeals} max={today.plannedMeals} tone="green" />

            <dl className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-ivory p-3">
                <dt className="text-xs text-slate">{t('annadanam.sponsorToday')}</dt>
                <dd className="text-sm font-semibold text-maroon">
                  {today.sponsorName ?? t('annadanam.noSponsor')}
                </dd>
              </div>
              <div className="rounded-lg bg-ivory p-3">
                <dt className="flex items-center gap-1 text-xs text-slate">
                  <Users className="h-3 w-3" aria-hidden />
                  {t('annadanam.volunteers')}
                </dt>
                <dd className="font-mono text-sm font-semibold text-maroon">{today.volunteers}</dd>
              </div>
            </dl>

            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-temple-saffron">
                {t('annadanam.menu')}
              </p>
              <ul className="flex flex-wrap gap-2">
                {today.menu.map((item) => (
                  <li key={item}>
                    <Badge tone="gold">{item}</Badge>
                  </li>
                ))}
              </ul>
            </div>
          </Card>

          {/* Sponsor CTA */}
          <Card className="flex flex-col justify-between gap-5 bg-maroon-gradient text-ivory">
            <div className="space-y-3">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-gold-gradient text-maroon-dark">
                <HandHeart className="h-6 w-6" aria-hidden />
              </span>
              <h2 className="font-display text-xl">{t('annadanam.sponsorTitle')}</h2>
              <p className="text-sm text-ivory/75">{t('annadanam.sponsorBody')}</p>
            </div>
            <div className="space-y-3">
              <p className="font-display text-3xl text-temple-gold">{formatINR(11000)}</p>
              <ButtonLink to="/donate" fullWidth>
                {t('annadanam.sponsorCta')}
              </ButtonLink>
            </div>
          </Card>
        </section>

        {/* Impact counter */}
        <section className="rounded-xl bg-gold-gradient p-8 text-center text-maroon-dark">
          <LotusIcon className="mx-auto mb-3 h-10 w-10" />
          <p className="font-display text-4xl sm:text-5xl">{formatNumber(totalMeals)}+</p>
          <p className="mt-2 text-sm font-medium">{t('annadanam.impact')}</p>
        </section>

        {/* Schedule */}
        <section className="space-y-4">
          <SectionTitle title={t('annadanam.scheduleTitle')} align="left" />
          <div className="overflow-hidden rounded-xl border border-maroon/10">
            <table className="w-full text-left text-sm">
              <thead className="bg-ivory text-xs uppercase tracking-wide text-slate">
                <tr>
                  <th scope="col" className="px-4 py-3">
                    Date
                  </th>
                  <th scope="col" className="px-4 py-3">
                    {t('annadanam.meals')}
                  </th>
                  <th scope="col" className="hidden px-4 py-3 sm:table-cell">
                    {t('annadanam.sponsorToday')}
                  </th>
                  <th scope="col" className="hidden px-4 py-3 md:table-cell">
                    {t('annadanam.menu')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-maroon/8 bg-white">
                {schedule.map((day) => (
                  <tr key={day.date.toISOString()} className="hover:bg-ivory/60">
                    <td className="px-4 py-3">
                      <span className="font-medium text-maroon">
                        {day.date.toLocaleDateString(dateLocale, { day: 'numeric', month: 'short' })}
                      </span>
                      <span className="ml-2 text-xs text-slate">
                        {day.date.toLocaleDateString(dateLocale, { weekday: 'short' })}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-maroon">
                      {formatNumber(day.plannedMeals)}
                    </td>
                    <td className="hidden px-4 py-3 text-slate sm:table-cell">
                      {day.sponsorName ?? (
                        <span className="text-temple-saffron">{t('annadanam.noSponsor')}</span>
                      )}
                    </td>
                    <td className="hidden px-4 py-3 text-xs text-slate md:table-cell">
                      {day.menu.slice(0, 3).join(', ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="flex items-center justify-center gap-2 text-sm text-slate">
          <UtensilsCrossed className="h-4 w-4 text-temple-gold" aria-hidden />
          {t('annadanam.subtitle')}
        </div>
      </div>
    </>
  );
}
