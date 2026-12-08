import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowRight, Check, Clock, Flame, RotateCcw, ShieldCheck } from 'lucide-react';
import { NAKSHATRAMS, SEVAS, formatINR, type SevaBooking, type SevaDefinition } from '@shared/index';
import { bookSeva } from '@/lib/services';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { useBookingStore } from '@/store/bookingStore';
import { useLocalisedField } from '@/hooks';
import { Badge, Input, Select } from '@/components/ui';
import { HubBanner } from '@/components/account/HubBanner';
import { dateLocale } from '@/i18n';
import { cn } from '@/lib/cn';

const TIME_SLOTS = ['06:00', '07:30', '09:00', '11:00', '17:00', '18:30', '19:30'];

type SevaTab = 'all' | 'daily' | 'special';

function todayISO(offset = 1) {
  const day = new Date();
  day.setDate(day.getDate() + offset);
  return day.toISOString().slice(0, 10);
}

export default function AccountPoojaPage() {
  const { t } = useTranslation();
  const profile = useDevoteeAuthStore((s) => s.profile)!;
  const setSeva = useBookingStore((s) => s.setSeva);
  const localised = useLocalisedField();

  const sevas = useMemo(() => SEVAS.filter((s) => s.isActive), []);
  const [tab, setTab] = useState<SevaTab>('all');
  const [chosen, setChosen] = useState<SevaDefinition | null>(null);
  const [name, setName] = useState(profile.name);
  const [gothram, setGothram] = useState(profile.gothram ?? '');
  const [nakshatram, setNakshatram] = useState(profile.nakshatram ?? '');
  const [date, setDate] = useState(todayISO);
  const [time, setTime] = useState(TIME_SLOTS[0]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<SevaBooking | null>(null);

  const visibleSevas = useMemo(() => {
    if (tab === 'daily') return sevas.filter((s) => s.amount <= 500);
    if (tab === 'special') return sevas.filter((s) => s.amount > 500);
    return sevas;
  }, [sevas, tab]);

  async function confirm(event: React.FormEvent) {
    event.preventDefault();
    if (!chosen) return;
    setBusy(true);
    try {
      const booking = await bookSeva({
        seva: chosen,
        name,
        phone: profile.phone,
        gothram: gothram || undefined,
        nakshatram: nakshatram || undefined,
        date: new Date(`${date}T00:00:00`),
        timeSlot: time,
      });
      setSeva(booking);
      setDone(booking);
      toast.success(t('hub.pooja.booked'));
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
          eyebrow={t('hub.nav.pooja')}
          title={t('hub.pooja.booked')}
          subtitle={t('hub.pooja.bookedBody')}
          backTo="/account"
          backLabel={t('hub.nav.dashboard')}
        />
        <div className="mx-auto max-w-xl">
          <div className="omg-card p-6 text-center sm:p-8">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
              <Check className="h-6 w-6" aria-hidden />
            </span>
            <h2 className="omg-heading mt-4 text-xl font-bold text-[#0B2F25]">
              {t('hub.pooja.booked')}
            </h2>
            <p className="mt-2 text-sm text-[#756E65]">{t('hub.pooja.bookedBody')}</p>

            <dl className="mt-6 space-y-2.5 rounded-2xl bg-[#FAF6F0] p-4 text-start text-sm">
              <Row label={t('hub.pooja.chosen')} value={done.sevaType} />
              <Row
                label={t('hub.pooja.when')}
                value={`${done.date.toLocaleDateString(dateLocale, { day: 'numeric', month: 'long' })} · ${done.timeSlot}`}
              />
              <Row label={t('seva.receipt')} value={done.receiptNumber} mono />
              <Row label={t('offering.total')} value={formatINR(done.amount)} />
            </dl>

            <p className="mt-4 text-xs text-[#756E65]">{t('offering.sevaComplete')}</p>

            <button
              type="button"
              onClick={() => {
                setDone(null);
                setChosen(null);
              }}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#E8E2D5] bg-white px-5 py-2.5 text-sm font-semibold text-[#0B2F25] hover:border-[#C48437]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden />
              {t('hub.pooja.another')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <HubBanner
        eyebrow={t('hub.nav.pooja')}
        title={t('hub.pooja.title')}
        subtitle={t('hub.pooja.sub')}
        backTo="/account"
        backLabel={t('hub.nav.dashboard')}
      >
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: t('hub.store.all') },
              { id: 'daily', label: t('seva.title') },
              { id: 'special', label: t('landing.specialWorship') },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                'rounded-full px-4 py-1.5 text-xs font-semibold transition-colors',
                tab === item.id
                  ? 'bg-[#0B2F25] text-white'
                  : 'border border-[#E8E2D5] bg-white text-[#756E65] hover:text-[#0B2F25]',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </HubBanner>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        {/* ------------------------------------------------- Pooja catalogue */}
        <section className="omg-card p-5" aria-labelledby="pooja-pick">
          <h2 id="pooja-pick" className="omg-heading mb-4 text-base font-bold text-[#0B2F25]">
            {t('hub.pooja.pick')}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {visibleSevas.map((seva) => {
              const selected = chosen?.id === seva.id;
              return (
                <li key={seva.id}>
                  <button
                    type="button"
                    onClick={() => setChosen(seva)}
                    aria-pressed={selected}
                    className={cn(
                      'relative flex h-full w-full flex-col items-start gap-1.5 rounded-2xl border p-4 text-start transition-all',
                      selected
                        ? 'border-[#0B2F25] bg-[#FAF6F0] ring-1 ring-[#0B2F25]'
                        : 'border-[#E8E2D5] bg-white hover:-translate-y-0.5 hover:border-[#C48437]',
                    )}
                  >
                    <span className="flex w-full items-start justify-between gap-2">
                      <span
                        className={cn(
                          'grid h-9 w-9 place-items-center rounded-xl',
                          selected ? 'bg-[#0B2F25] text-[#F0BE60]' : 'bg-[#FFF8EB] text-[#C48437]',
                        )}
                      >
                        <Flame className="h-4 w-4" aria-hidden />
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="num text-sm font-bold text-[#0B2F25]">
                          {formatINR(seva.amount)}
                        </span>
                        {selected && (
                          <span className="grid h-5 w-5 place-items-center rounded-full bg-[#0B2F25] text-white">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </span>
                    </span>
                    <span className="omg-heading mt-1 text-sm font-bold text-[#0B2F25]">
                      {localised(seva, 'name')}
                    </span>
                    <span className="line-clamp-2 text-xs leading-relaxed text-[#756E65]">
                      {localised(seva, 'description')}
                    </span>
                    <span className="mt-auto flex flex-wrap items-center gap-2 pt-2.5 text-[11px] text-[#756E65]">
                      {seva.durationMin > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3 text-[#C48437]" aria-hidden />
                          {t('hub.pooja.duration', { count: seva.durationMin })}
                        </span>
                      )}
                      <span>· {t('hub.pooja.perDay', { count: seva.dailyCapacity })}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {/* ----------------------------------------------------- Sticky rail form */}
        <div className="space-y-5">
          <form onSubmit={confirm} className="omg-card sticky top-6 space-y-4 p-5">
            <h2 className="omg-heading text-base font-bold text-[#0B2F25]">
              {t('hub.pooja.details')}
            </h2>

            {chosen ? (
              <div className="flex items-start justify-between gap-3 rounded-xl border border-[#E8E2D5] bg-[#FAF6F0] p-3.5">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#C48437]">
                    {t('hub.pooja.chosen')}
                  </p>
                  <p className="omg-heading mt-0.5 text-sm font-bold text-[#0B2F25]">
                    {localised(chosen, 'name')}
                  </p>
                </div>
                <Badge tone="gold">{formatINR(chosen.amount)}</Badge>
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-[#E8E2D5] bg-[#FAF6F0]/60 px-4 py-6 text-center text-xs text-[#756E65]">
                {t('hub.pooja.pick')}
              </p>
            )}

            <Input
              label={t('darshan.name')}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label={t('seva.selectDate')}
                type="date"
                value={date}
                min={todayISO(0)}
                onChange={(e) => setDate(e.target.value)}
                required
              />
              <Select
                label={t('seva.selectTime')}
                value={time}
                onChange={(e) => setTime(e.target.value)}
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </Select>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label={t('seva.gothram')}
                value={gothram}
                onChange={(e) => setGothram(e.target.value)}
                hint={t('common.optional')}
              />
              <Select
                label={t('seva.nakshatram')}
                value={nakshatram}
                onChange={(e) => setNakshatram(e.target.value)}
              >
                <option value="">{t('seva.selectNakshatram')}</option>
                {NAKSHATRAMS.map((star) => (
                  <option key={star} value={star}>
                    {star}
                  </option>
                ))}
              </Select>
            </div>

            <button
              type="submit"
              disabled={!chosen || busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0B2F25] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#0B2F25]/25 transition-colors hover:bg-[#0D3B2E] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? t('offering.offering') : t('hub.pooja.confirm')}
              <ArrowRight className="h-4 w-4 text-[#F0BE60]" aria-hidden />
            </button>

            <div className="flex items-start gap-2 rounded-xl bg-[#FAF6F0] p-3 text-[11px] text-[#756E65]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0B2F25]" aria-hidden />
              <span>{t('offering.sevaNotice')}</span>
            </div>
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
