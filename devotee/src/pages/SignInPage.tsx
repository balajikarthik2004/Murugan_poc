import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { ArrowLeft, ArrowRight, ChevronDown, Eye, EyeOff, FlaskConical, LockKeyhole, MapPin, UserRound } from 'lucide-react';
import { DEMO_DEVOTEES, TEMPLE, planFor } from '@shared/index';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { useLanguage, useLocalisedField } from '@/hooks';
import { Badge, Button, Input } from '@/components/ui';
import './SignInPage.css';

interface FormValues {
  identifier: string;
  password: string;
}

export default function SignInPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const profile = useDevoteeAuthStore((s) => s.profile);
  const signIn = useDevoteeAuthStore((s) => s.signIn);
  const localised = useLocalisedField();
  const { language } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const templeName = language === 'ta' ? TEMPLE.nameTA : language === 'hi' ? TEMPLE.nameHI : TEMPLE.name;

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
    <div className="sign-in-page grid w-full content-center px-4 py-6 sm:px-8 lg:py-5">
      <div className="sign-in-card relative mx-auto w-full max-w-[72rem] overflow-hidden rounded-[1.5rem] border border-line bg-[#fffdf8] lg:grid">
        <section aria-labelledby="sign-in-title" className="flex min-w-0 items-center justify-center px-5 py-7 sm:px-12 lg:col-start-2 lg:row-start-1 lg:py-5">
          <div className="w-full max-w-[27rem]">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl border border-temple-deep/10 bg-[#edf2e9] text-temple-deep">
                <UserRound className="h-5 w-5" aria-hidden="true" />
              </div>
              <Link to="/" className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-ink-soft hover:bg-temple-deep/5">
                <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t('nav.home')}
              </Link>
            </div>
            <h1 id="sign-in-title" className="text-4xl font-semibold leading-tight sm:text-[3.1rem]">
              {t('account.signInTitle')}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft sm:text-base">{t('account.signInSubtitle')}</p>

            <form onSubmit={form.handleSubmit(onSubmit)} className="mt-5 space-y-3.5" noValidate>
              <div className="sign-in-field relative">
                <Input
                  label={t('account.identifier')}
                  autoComplete="username"
                  error={form.formState.errors.identifier?.message}
                  {...form.register('identifier', { required: t('account.identifierRequired') })}
                />
                <UserRound className="sign-in-field-icon" aria-hidden="true" />
              </div>
              <div className="sign-in-field sign-in-password relative">
                <Input
                  label={t('account.password')}
                  type={passwordVisible ? 'text' : 'password'}
                  autoComplete="current-password"
                  error={form.formState.errors.password?.message}
                  {...form.register('password', { required: t('account.passwordRequired') })}
                />
                <LockKeyhole className="sign-in-field-icon" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => setPasswordVisible((visible) => !visible)}
                  aria-label={t(passwordVisible ? 'account.hidePassword' : 'account.showPassword')}
                  className="absolute right-1 top-[1.625rem] grid h-11 w-11 place-items-center rounded-xl text-ink-soft hover:bg-temple-deep/5 focus-visible:ring-inset"
                >
                  {passwordVisible ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
                </button>
              </div>
              <Button
                type="submit"
                size="lg"
                fullWidth
                loading={busy}
                className="relative min-h-[3.25rem]"
                rightIcon={<ArrowRight className="absolute right-4 h-4 w-4" aria-hidden="true" />}
              >
                {t('account.signIn')}
              </Button>
            </form>

            <p className="mt-4 text-center text-sm text-ink-soft">
              {t('account.noAccount')}{' '}
              <Link to="/register" className="rounded-sm font-semibold text-temple-deep underline decoration-temple-gold-600 underline-offset-4 hover:decoration-2">
                {t('account.createOne')}
              </Link>
            </p>

            <details
              className="group mt-4 rounded-2xl border border-line bg-ivory-hi"
              onKeyDown={(event) => {
                if (event.key === 'Escape' && event.currentTarget.open) {
                  event.currentTarget.open = false;
                  event.currentTarget.querySelector('summary')?.focus();
                }
              }}
            >
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2.5 rounded-2xl px-3 py-2 text-xs font-semibold text-ink-soft hover:bg-temple-deep/5 [&::-webkit-details-marker]:hidden">
                <FlaskConical className="h-4 w-4 shrink-0 text-temple-deep" aria-hidden="true" />
                <span className="flex-1">{t('account.demoAccounts')}</span>
                <ChevronDown className="h-4 w-4 shrink-0 group-open:rotate-180" aria-hidden="true" />
              </summary>
              <div className="sign-in-demo-panel border-t border-line bg-ivory-hi px-2 pb-3 pt-2 lg:rounded-xl lg:border lg:bg-[#fffdf8] lg:shadow-lift">
                <ul className="grid gap-1 lg:grid-cols-2">
                  {DEMO_DEVOTEES.map((devotee) => (
                    <li key={devotee.id}>
                      <button
                        type="button"
                        onClick={(event) => {
                          form.resetField('identifier', { defaultValue: devotee.phone });
                          form.resetField('password', { defaultValue: 'demo' });
                          setPasswordVisible(false);
                          event.currentTarget.closest('details')?.removeAttribute('open');
                          form.setFocus('identifier');
                        }}
                        className="flex h-full w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-left hover:bg-ivory-lo lg:flex-col lg:items-start lg:gap-1"
                      >
                        <span>
                          <span className="block text-xs font-semibold text-ink">{devotee.name}</span>
                          <span className="num block text-2xs text-ink-soft">{devotee.phone}</span>
                        </span>
                        <Badge tone={devotee.membership.tier === 'devotee' ? 'neutral' : 'gold'} className="shrink-0">
                          {localised(planFor(devotee.membership.tier), 'name')}
                        </Badge>
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 px-2 text-2xs leading-relaxed text-ink-soft">{t('account.demoNote')}</p>
              </div>
            </details>
          </div>
        </section>

        <aside className="sign-in-temple relative isolate hidden min-w-0 flex-col justify-end overflow-hidden bg-temple-deep lg:col-start-1 lg:row-start-1 lg:flex">
          <img
            src="/assets/temple/darshan-gopuram.jpg"
            width="720"
            height="1280"
            alt=""
            className="absolute inset-0 -z-20 h-full w-full object-cover"
          />
          <div className="sign-in-temple-copy px-9 pb-9 pt-24 xl:px-12 xl:pb-11">
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-temple-gold-300">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              {templeName}
            </p>
            <h2 className="max-w-lg text-3xl font-semibold leading-tight text-ivory xl:text-[2.75rem]">
              {t('account.signInHeadline')}
            </h2>
          </div>
        </aside>
      </div>
    </div>
  );
}
