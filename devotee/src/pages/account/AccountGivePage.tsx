import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  Check,
  CreditCard,
  Eye,
  FileCheck2,
  Info,
  Landmark,
  Lock,
  Receipt,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { TEMPLE, formatINR, type Donation, type DonationType } from '@shared/index';
import { submitDonation } from '@/lib/services';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { useBookingStore } from '@/store/bookingStore';
import { useLocalisedField } from '@/hooks';
import { Modal } from '@/components/ui';
import { HubBanner } from '@/components/account/HubBanner';
import { dateLocale } from '@/i18n';
import { cn } from '@/lib/cn';

const EIGHTY_G_FLOOR = 500;
const REFERENCE_PRESETS = [101, 501, 1001, 2501, 5001] as const;

const CAUSE_ITEMS: Array<{
  id: DonationType;
  name: string;
  nameTA: string;
  nameHI: string;
  description: string;
  descriptionTA: string;
  descriptionHI: string;
  image: string;
}> = [
  {
    id: 'hundi',
    name: 'General Hundi',
    nameTA: 'உண்டியல் காணிக்கை',
    nameHI: 'सामान्य हुंडी',
    description: 'Sacred hundi offering towards daily rituals and temple upkeep.',
    descriptionTA: 'தினசரி பூஜைகள் மற்றும் கோயில் பராமரிப்புக்கான புனித உண்டியல் காணிக்கை.',
    descriptionHI: 'दैनिक पूजा और मंदिर रखरखाव हेतु पावन हुंडी भेंट।',
    image: '/assets/temple/shrine-murugan-illustration.png',
  },
  {
    id: 'annadanam',
    name: 'Annadanam',
    nameTA: 'அன்னதானம்',
    nameHI: 'अन्नदानम',
    description: 'Free sacred meals served daily to every devotee visiting the temple.',
    descriptionTA: 'கோயிலுக்கு வரும் அனைத்து பக்தர்களுக்கும் தினமும் வழங்கப்படும் அன்னதானம்.',
    descriptionHI: 'मंदिर आने वाले सभी भक्तों को प्रतिदिन निःशुल्क पवित्र भोजन।',
    image: '/images/events/annadanam.jpg',
  },
  {
    id: 'seva',
    name: 'Pooja & Abhishekam',
    nameTA: 'பூஜை & அபிஷேகம்',
    nameHI: 'पूजा एवं अभिषेकम',
    description: 'Support daily abhishekam, alankaram and special pooja services.',
    descriptionTA: 'தினசரி அபிஷேகம், அலங்காரம் மற்றும் சிறப்பு பூஜை சேவைகளுக்கான நன்கொடை.',
    descriptionHI: 'दैनिक अभिषेक, अलंकार और विशेष पूजा सेवाओं के लिए सहयोग।',
    image: '/assets/temple/festival-card-lamp.png',
  },
];

type Frequency = 'one-time' | 'recurring' | 'pledge';
type PayMethod = 'upi' | 'card' | 'netbanking' | 'wallet';

const FREQUENCIES: Array<{ id: Frequency; label: string; desc: string }> = [
  { id: 'one-time', label: 'One-time', desc: 'Single sacred contribution' },
  { id: 'recurring', label: 'Recurring', desc: 'Monthly standing support' },
  { id: 'pledge', label: 'Pledge', desc: 'Commit for festival cycle' },
];

const PAYMENT_METHODS: Array<{
  id: PayMethod;
  label: string;
  badge?: string;
  Icon: typeof Smartphone;
}> = [
  { id: 'upi', label: 'UPI (Google Pay, PhonePe, Paytm)', badge: 'UPI', Icon: Smartphone },
  { id: 'card', label: 'Debit / Credit Card', Icon: CreditCard },
  { id: 'netbanking', label: 'Net Banking', Icon: Landmark },
  { id: 'wallet', label: 'Wallet', Icon: Wallet },
];

export default function AccountGivePage() {
  const { t } = useTranslation();
  const profile = useDevoteeAuthStore((s) => s.profile)!;
  const setDonation = useBookingStore((s) => s.setDonation);
  const localised = useLocalisedField();

  const [frequency, setFrequency] = useState<Frequency>('one-time');
  const [cause, setCause] = useState<(typeof CAUSE_ITEMS)[number]>(CAUSE_ITEMS[0]);
  const [amount, setAmount] = useState<number>(501);
  const [custom, setCustom] = useState('');
  const [donorName, setDonorName] = useState(profile.name);
  const [donorPhone, setDonorPhone] = useState(profile.phone.replace(/^\+91\s*/, ''));
  const [donorEmail, setDonorEmail] = useState(profile.email ?? '');
  const [anonymous, setAnonymous] = useState(false);
  const [message, setMessage] = useState('');
  const [payMethod, setPayMethod] = useState<PayMethod>('upi');
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Donation | null>(null);

  const effective = custom ? Math.max(0, Number(custom) || 0) : amount;
  const canPay =
    effective > 0 && donorName.trim().length > 0 && donorPhone.trim().length >= 8 && !busy;

  async function offer(event?: React.FormEvent) {
    event?.preventDefault();
    if (!canPay) return;
    setBusy(true);
    try {
      const donation = await submitDonation({
        donorName: anonymous ? 'Anonymous Devotee' : donorName.trim(),
        phone: `+91 ${donorPhone.trim()}`,
        email: donorEmail.trim() || undefined,
        amount: effective,
        type: cause.id,
        paymentMethod: payMethod === 'upi' ? 'upi' : 'online',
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
          eyebrow="SECURE TEMPLE DONATIONS"
          title={t('hub.give.thanks')}
          subtitle={t('hub.give.thanksBody')}
          backTo="/account"
          backLabel={t('hub.nav.dashboard')}
        />
        <div className="mx-auto max-w-xl">
          <div className="rounded-2xl border border-[#E8E2D5] bg-white p-6 text-center shadow-xs sm:p-8">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-[#15803D] ring-1 ring-emerald-200">
              <Check className="h-6 w-6" aria-hidden />
            </span>
            <h2 className="omg-heading mt-4 text-xl font-bold text-[#0B2F25]">
              {t('hub.give.thanks')}
            </h2>
            <p className="mt-2 text-sm text-slate-600">{t('hub.give.thanksBody')}</p>

            <p className="omg-heading mt-5 text-3xl font-extrabold text-[#0B2F25]">
              {formatINR(done.amount)}
            </p>

            <dl className="mt-5 space-y-2.5 rounded-2xl bg-[#FAF6F0] p-4 text-start text-sm">
              <Row label={t('hub.give.cause')} value={localised(cause, 'name')} />
              <Row label="Frequency" value={FREQUENCIES.find((f) => f.id === frequency)?.label ?? 'One-time'} />
              <Row label={t('donate.receiptNo')} value={done.receiptNumber} mono />
              <Row
                label={t('common.date')}
                value={done.date.toLocaleDateString(dateLocale, {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              />
            </dl>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setDone(null)}
                className="inline-flex items-center gap-2 rounded-full bg-[#0B2F25] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#073C2C]"
              >
                <RotateCcw className="h-4 w-4 text-[#F0BE60]" aria-hidden />
                {t('hub.give.again')}
              </button>
              <Link
                to="/account/receipts"
                className="inline-flex items-center gap-2 rounded-full border border-[#E8E2D5] bg-white px-5 py-2.5 text-sm font-semibold text-[#0B2F25] hover:border-[#C48437]"
              >
                <Receipt className="h-4 w-4 text-[#C48437]" aria-hidden />
                {t('hub.give.receipts')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* ----------------------------------------- Reference Hero Banner */}
      <HubBanner
        eyebrow="SECURE TEMPLE DONATIONS"
        title="Make a Donation"
        subtitle={`Support temple services, annadanam and a range of sacred activities at ${localised(TEMPLE, 'name')}.`}
      />

      {/* ----------------------------------------- 2-Column Checkout Layout */}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        {/* Left Panel: Frequency + Causes + Amount + Donor Information */}
        <form
          onSubmit={offer}
          className="space-y-7 rounded-2xl border border-[#E8E2D5] bg-white p-5 shadow-xs sm:p-7"
        >
          {/* 1. Donation Frequency */}
          <section>
            <h2 className="omg-heading text-base font-bold text-[#0B2F25]">
              Donation Frequency
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {FREQUENCIES.map((item) => {
                const active = frequency === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFrequency(item.id)}
                    aria-pressed={active}
                    className={cn(
                      'flex items-start gap-2.5 rounded-2xl border p-3.5 text-start transition-all',
                      active
                        ? 'border-[#0B2F25] bg-[#F0FDF4]/50 ring-1 ring-[#0B2F25] shadow-sm'
                        : 'border-[#E8E2D5] bg-white hover:border-[#C48437]',
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border',
                        active ? 'border-[#0B2F25] bg-[#0B2F25]' : 'border-slate-300 bg-white',
                      )}
                    >
                      {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-[#0B2F25]">{item.label}</span>
                      <span className="mt-0.5 block text-[11px] text-slate-500">{item.desc}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Choose Where Your Donation Goes */}
          <section>
            <div className="flex items-center justify-between gap-2">
              <h2 className="omg-heading text-base font-bold text-[#0B2F25]">
                Choose Where Your Donation Goes
              </h2>
              <button
                type="button"
                onClick={() => setDetailsOpen(true)}
                className="inline-flex items-center gap-1 rounded-full border border-[#E8E2D5] bg-[#FAF6F0] px-3 py-1 text-xs font-semibold text-[#0B2F25] transition-colors hover:border-[#C48437]"
              >
                <Info className="h-3.5 w-3.5 text-[#C48437]" aria-hidden />
                View Details
              </button>
            </div>

            <div className="mt-3 grid gap-3.5 sm:grid-cols-3">
              {CAUSE_ITEMS.map((item) => {
                const active = cause.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCause(item)}
                    aria-pressed={active}
                    className={cn(
                      'group relative flex flex-col overflow-hidden rounded-2xl border text-start transition-all',
                      active
                        ? 'border-2 border-[#0B2F25] bg-[#F0FDF4]/30 shadow-sm'
                        : 'border-[#E8E2D5] bg-white hover:border-[#C48437]',
                    )}
                  >
                    <div className="relative h-28 w-full overflow-hidden bg-[#0B2F25]">
                      <img
                        src={item.image}
                        alt={localised(item, 'name')}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      {active && (
                        <span className="absolute right-2.5 top-2.5 grid h-6 w-6 place-items-center rounded-full bg-[#0B2F25] text-white shadow-sm">
                          <Check className="h-3.5 w-3.5" aria-hidden />
                        </span>
                      )}
                    </div>
                    <div className="p-3.5">
                      <p className="omg-heading text-sm font-bold text-[#0B2F25]">
                        {localised(item, 'name')}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {localised(item, 'description')}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Select Amount */}
          <section>
            <h2 className="omg-heading text-base font-bold text-[#0B2F25]">Select Amount</h2>

            <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
              {REFERENCE_PRESETS.map((preset) => {
                const active = !custom && amount === preset;
                const popular = preset === 501;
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
                      'relative flex h-12 items-center justify-center rounded-xl border num text-sm font-bold transition-all',
                      active
                        ? 'border-[#0B2F25] bg-[#0B2F25] text-white shadow-sm ring-1 ring-[#0B2F25]'
                        : 'border-[#E8E2D5] bg-white text-[#0B2F25] hover:border-[#C48437]',
                    )}
                  >
                    {popular && (
                      <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#C48437] px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-white shadow-xs">
                        MOST CHOSEN
                      </span>
                    )}
                    {formatINR(preset)}
                  </button>
                );
              })}
            </div>

            <div className="relative mt-3.5">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-500">
                ₹
              </span>
              <input
                type="number"
                min={1}
                inputMode="numeric"
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
                placeholder="Enter custom amount"
                aria-label="Enter custom amount"
                className="h-12 w-full rounded-xl border border-[#E8E2D5] bg-[#FAF6F0]/50 pl-9 pr-4 num text-sm font-semibold text-[#0B2F25] placeholder:font-normal placeholder:text-slate-400 focus:border-[#0B2F25] focus:bg-white focus:outline-none"
              />
            </div>
          </section>

          {/* 4. Donor Information */}
          <section className="space-y-4 border-t border-[#E8E2D5] pt-6">
            <h2 className="omg-heading text-base font-bold text-[#0B2F25]">Donor Information</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Full Name <span className="text-[#e32c26]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#E8E2D5] bg-white px-3.5 text-sm text-[#0B2F25] focus:border-[#0B2F25] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Mobile Number <span className="text-[#e32c26]">*</span>
                </label>
                <div className="flex h-11 overflow-hidden rounded-xl border border-[#E8E2D5] bg-white focus-within:border-[#0B2F25]">
                  <span className="grid place-items-center border-r border-[#E8E2D5] bg-[#FAF6F0] px-3 num text-xs font-bold text-slate-600">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    value={donorPhone}
                    onChange={(e) => setDonorPhone(e.target.value)}
                    className="w-full px-3 num text-sm text-[#0B2F25] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Email Address (Optional)
              </label>
              <input
                type="email"
                value={donorEmail}
                onChange={(e) => setDonorEmail(e.target.value)}
                placeholder="For 80G tax receipt copy"
                className="h-11 w-full rounded-xl border border-[#E8E2D5] bg-white px-3.5 text-sm text-[#0B2F25] placeholder:text-slate-400 focus:border-[#0B2F25] focus:outline-none"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(e) => setAnonymous(e.target.checked)}
                className="h-4 w-4 rounded border-[#E8E2D5] text-[#0B2F25] focus:ring-[#0B2F25]"
              />
              <span>Donate Anonymously</span>
            </label>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label className="font-semibold text-slate-700">
                  Dedication / Prayer Note (Optional)
                </label>
                <span className="num text-[11px] text-slate-400">{message.length}/200</span>
              </div>
              <textarea
                rows={3}
                maxLength={200}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Gothram, Nakshatram, or family prayer sankalpam..."
                className="w-full rounded-xl border border-[#E8E2D5] bg-white p-3 text-sm text-[#0B2F25] placeholder:text-slate-400 focus:border-[#0B2F25] focus:outline-none"
              />
            </div>
          </section>
        </form>

        {/* Right Sticky Panel: Donation Summary + Pay Securely + Why Donate */}
        <aside className="space-y-5 xl:sticky xl:top-6 xl:self-start">
          {/* 1. Donation Summary */}
          <section className="rounded-2xl border border-[#E8E2D5] bg-white p-5 shadow-xs">
            <h3 className="omg-heading text-base font-bold text-[#0B2F25]">Donation Summary</h3>

            <dl className="mt-4 space-y-2.5 text-xs">
              <Row label="Temple" value={localised(TEMPLE, 'name')} />
              <Row label={t('hub.give.cause')} value={localised(cause, 'name')} />
              <Row
                label="Frequency"
                value={FREQUENCIES.find((f) => f.id === frequency)?.label ?? 'One-time'}
              />
              <Row label={t('hub.give.amount')} value={formatINR(effective)} />
              <div className="flex items-center justify-between gap-3">
                <dt className="inline-flex items-center gap-1 text-slate-500">
                  Processing Fee
                  <span
                    title="Zero processing fee. Covered entirely by the temple trust."
                    className="cursor-help text-[#C48437]"
                  >
                    <Info className="h-3.5 w-3.5" aria-hidden />
                  </span>
                </dt>
                <dd className="num font-semibold text-[#15803D]">₹0</dd>
              </div>
            </dl>

            <div className="mt-4 flex items-center justify-between rounded-xl bg-[#F0FDF4] px-4 py-3">
              <span className="text-xs font-bold text-[#0B2F25]">Total Payable</span>
              <span className="omg-heading num text-xl font-extrabold text-[#15803D]">
                {formatINR(effective)}
              </span>
            </div>
          </section>

          {/* 2. Pay Securely */}
          <section className="rounded-2xl border border-[#E8E2D5] bg-white p-5 shadow-xs">
            <h3 className="omg-heading text-base font-bold text-[#0B2F25]">Pay Securely</h3>

            <div className="mt-3.5 space-y-2">
              {PAYMENT_METHODS.map(({ id, label, badge, Icon }) => {
                const active = payMethod === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPayMethod(id)}
                    aria-pressed={active}
                    className={cn(
                      'flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-start text-xs font-semibold transition-all',
                      active
                        ? 'border-[#0B2F25] bg-[#F0FDF4]/45 text-[#0B2F25] ring-1 ring-[#0B2F25]'
                        : 'border-[#E8E2D5] bg-white text-slate-600 hover:border-[#C48437]',
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-[#0B2F25]" aria-hidden />
                      <span>{label}</span>
                    </span>
                    {badge && (
                      <span className="rounded-full bg-[#FAF6F0] px-2 py-0.5 text-[10px] font-bold text-[#C48437]">
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => void offer()}
              disabled={!canPay}
              className="mt-4 inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-[#0B2F25] py-3.5 text-sm font-bold text-white shadow-md shadow-[#0B2F25]/20 transition-all hover:bg-[#073C2C] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
            >
              <Lock className="h-4 w-4 text-[#F0BE60]" aria-hidden />
              {busy ? t('hub.give.offering') : `Proceed to Pay ${formatINR(effective)}`}
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#15803D]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
              Your payment is secure and encrypted.
            </p>
          </section>

          {/* 3. Trust Badges Card */}
          <section className="rounded-2xl border border-[#E8E2D5] bg-white p-5 shadow-xs">
            <h3 className="omg-heading text-xs font-bold uppercase tracking-wider text-[#0B2F25]">
              Why Donate with {localised(TEMPLE, 'name')}?
            </h3>
            <div className="mt-3.5 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-[#FAF6F0] p-2.5">
                <FileCheck2 className="mx-auto h-4 w-4 text-[#C48437]" aria-hidden />
                <p className="mt-1.5 text-[11px] font-bold text-[#0B2F25]">Digital Receipt</p>
                <p className="mt-0.5 text-[10px] leading-snug text-slate-500">
                  Instant 80G tax exemption receipt.
                </p>
              </div>
              <div className="rounded-xl bg-[#FAF6F0] p-2.5">
                <Eye className="mx-auto h-4 w-4 text-[#165B43]" aria-hidden />
                <p className="mt-1.5 text-[11px] font-bold text-[#0B2F25]">Transparency</p>
                <p className="mt-0.5 text-[10px] leading-snug text-slate-500">
                  Track how your support helps.
                </p>
              </div>
              <div className="rounded-xl bg-[#FAF6F0] p-2.5">
                <ShieldCheck className="mx-auto h-4 w-4 text-[#0B2F25]" aria-hidden />
                <p className="mt-1.5 text-[11px] font-bold text-[#0B2F25]">Secure Pay</p>
                <p className="mt-0.5 text-[10px] leading-snug text-slate-500">
                  Safe options via UPI & cards.
                </p>
              </div>
            </div>
          </section>
        </aside>
      </div>

      {/* ----------------------------------------- View Details Modal */}
      <Modal
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        title="Where Your Donation Goes"
      >
        <div className="space-y-4">
          {CAUSE_ITEMS.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-3.5 rounded-xl border border-[#E8E2D5] bg-[#FAF6F0]/60 p-3"
            >
              <img
                src={item.image}
                alt={localised(item, 'name')}
                className="h-16 w-16 shrink-0 rounded-lg object-cover"
              />
              <div>
                <h4 className="omg-heading text-sm font-bold text-[#0B2F25]">
                  {localised(item, 'name')}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {localised(item, 'description')}
                </p>
              </div>
            </div>
          ))}
          <p className="rounded-xl bg-[#F0FDF4] p-3 text-xs font-medium text-[#15803D]">
            Donations above ₹500 qualify for instant Section 80G tax exemption digital receipts.
          </p>
        </div>
      </Modal>
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-slate-500">{label}</dt>
      <dd className={cn('num text-end font-semibold text-[#0B2F25]', mono && 'code text-xs')}>
        {value}
      </dd>
    </div>
  );
}
