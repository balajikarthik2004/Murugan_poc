import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { LogIn, ShieldCheck } from 'lucide-react';
import { DEMO_DEVOTEES, TEMPLE, planFor } from '@shared/index';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { useLocalisedField } from '@/hooks';
import { Badge, Button, Input } from '@/components/ui';
import { TempleLogo } from '@/components/common';

interface FormValues {
  identifier: string;
  password: string;
}

/**
 * Devotee sign-in. Split layout: the temple on the left, the form on the right.
 * Clearly labelled as a prototype — there is no real authentication behind it.
 */
export default function SignInPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const profile = useDevoteeAuthStore((s) => s.profile);
  const signIn = useDevoteeAuthStore((s) => s.signIn);
  const localised = useLocalisedField();
  const [busy, setBusy] = useState(false);

  const form = useForm<FormValues>({
    defaultValues: { identifier: DEMO_DEVOTEES[0].phone, password: 'demo' },
  });

  if (profile) return <Navigate to="/account" replace />;

  async function onSubmit(values: FormValues) {
    setBusy(true);
    try {
      const signedIn = await signIn(values.identifier, values.password);
      toast.success(t('account.welcomeBack', { name: signedIn.name }));
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from && from !== '/signin' ? from : '/account', { replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('account.signInFailed'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-[calc(100svh-4rem)] lg:grid-cols-[1fr_1fr]">
      {/* ------------------------------------------------------ Brand side */}
      <aside className="relative hidden overflow-hidden bg-green-gradient p-10 lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute -right-20 top-10 h-[26rem] w-[26rem] rounded-full bg-temple-gold/12 blur-3xl" />
          <div className="kolam-dots absolute inset-0 opacity-50" />
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <TempleLogo size="md" rounded="rounded-xl" className="ring-1 ring-temple-gold/40" />
          <div>
            <p className="font-display text-base font-semibold text-ivory">{TEMPLE.name}</p>
            <p className="text-2xs font-bold uppercase tracking-eyebrow text-temple-gold-300">
              Hosur · Hilltop Shrine
            </p>
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="font-display text-4xl font-semibold leading-tight text-ivory">
            {t('account.signInHeadline')}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-ivory/70">
            {t('account.signInBlurb')}
          </p>
          <ul className="mt-7 space-y-3">
            {['account.perkTokens', 'account.perkHistory', 'account.perkMembership'].map((key) => (
              <li key={key} className="flex items-start gap-2.5 text-sm text-ivory/80">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-temple-gold" aria-hidden />
                {t(key)}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-2xs text-ivory/40">
          {TEMPLE.address.line2} · {TEMPLE.address.pincode}
        </p>
      </aside>

      {/* ------------------------------------------------------------ Form */}
      <main className="flex items-center justify-center px-5 py-12 sm:px-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-sm"
        >
          <h1 className="font-display text-2xl font-semibold text-temple-deep sm:text-3xl">
            {t('account.signInTitle')}
          </h1>
          <p className="mt-1.5 text-sm text-ink-mute">{t('account.signInSubtitle')}</p>

          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-7 space-y-4" noValidate>
            <Input
              label={t('account.identifier')}
              hint={t('account.identifierHint')}
              autoComplete="username"
              inputMode="text"
              error={form.formState.errors.identifier?.message}
              {...form.register('identifier', { required: t('account.identifierRequired') })}
            />
            <Input
              label={t('account.password')}
              type="password"
              autoComplete="current-password"
              error={form.formState.errors.password?.message}
              {...form.register('password', { required: t('account.passwordRequired') })}
            />
            <Button
              type="submit"
              size="lg"
              fullWidth
              loading={busy}
              leftIcon={<LogIn className="h-5 w-5" />}
            >
              {t('account.signIn')}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-ink-soft">
            {t('account.noAccount')}{' '}
            <Link
              to="/register"
              className="font-semibold text-temple-deep underline decoration-temple-gold decoration-2 underline-offset-4"
            >
              {t('account.createOne')}
            </Link>
          </p>

          {/* ------------------------------------------ Prototype accounts */}
          <div className="mt-8 rounded-2xl border border-line bg-ivory-hi p-4">
            <p className="flex items-center gap-1.5 text-2xs font-bold uppercase tracking-wider text-ink-mute">
              <ShieldCheck className="h-3.5 w-3.5 text-temple-green" aria-hidden />
              {t('account.demoAccounts')}
            </p>
            <ul className="mt-3 space-y-1">
              {DEMO_DEVOTEES.map((devotee) => (
                <li key={devotee.id}>
                  <button
                    type="button"
                    onClick={() => {
                      form.setValue('identifier', devotee.phone);
                      form.setValue('password', 'demo');
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-ivory-lo"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-semibold text-ink">
                        {devotee.name}
                      </span>
                      <span className="block font-mono text-2xs text-ink-mute">
                        {devotee.phone}
                      </span>
                    </span>
                    <Badge
                      tone={devotee.membership.tier === 'devotee' ? 'neutral' : 'gold'}
                      className="shrink-0"
                    >
                      {localised(planFor(devotee.membership.tier), 'name')}
                    </Badge>
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-2xs leading-relaxed text-ink-mute">
              {t('account.demoNote')}
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
