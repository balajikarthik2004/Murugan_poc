import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { UserPlus } from 'lucide-react';
import { GOTHRAMS, NAKSHATRAMS, TEMPLE } from '@shared/index';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { Button, Input, Select } from '@/components/ui';
import { PrototypeNote, TempleLogo } from '@/components/common';

interface FormValues {
  name: string;
  phone: string;
  email: string;
  city: string;
  gothram: string;
  nakshatram: string;
  password: string;
  confirm: string;
}

/**
 * Devotee registration.
 *
 * Gothram and nakshatram are asked for here rather than at every booking,
 * because the priest needs both for an archanai and devotees should not have
 * to recall them each time. Both are optional — plenty of devotees do not know
 * theirs, and the form must not block them.
 */
export default function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const profile = useDevoteeAuthStore((s) => s.profile);
  const register = useDevoteeAuthStore((s) => s.register);
  const [busy, setBusy] = useState(false);

  const form = useForm<FormValues>({
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      city: 'Hosur',
      gothram: '',
      nakshatram: '',
      password: '',
      confirm: '',
    },
  });

  if (profile) return <Navigate to="/account" replace />;

  async function onSubmit(values: FormValues) {
    setBusy(true);
    try {
      const created = await register({
        name: values.name,
        phone: values.phone,
        email: values.email || undefined,
        city: values.city || undefined,
        gothram: values.gothram || undefined,
        nakshatram: values.nakshatram || undefined,
      });
      toast.success(t('account.registered', { id: created.devoteeId }));
      navigate('/account', { replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('account.registerFailed'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-ivory pb-20 lg:pb-0">
      <div className="bg-green-gradient">
        <div className="container-page flex items-center gap-3.5 py-8">
          <TempleLogo size="md" rounded="rounded-xl" className="ring-1 ring-temple-gold/40" />
          <div>
            <p className="text-2xs font-bold uppercase tracking-eyebrow text-temple-gold-300">
              {TEMPLE.name}
            </p>
            <h1 className="font-display text-2xl font-semibold text-ivory">
              {t('account.registerTitle')}
            </h1>
          </div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="container-page -mt-6 max-w-2xl"
      >
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="card space-y-6 p-6 sm:p-8"
          noValidate
        >
          <p className="text-sm leading-relaxed text-ink-soft">{t('account.registerBlurb')}</p>

          <fieldset className="space-y-4">
            <legend className="eyebrow mb-3">{t('account.sectionYou')}</legend>
            <Input
              label={t('account.fullName')}
              required
              autoComplete="name"
              error={form.formState.errors.name?.message}
              {...form.register('name', { required: t('account.nameRequired') })}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label={t('account.phone')}
                required
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                placeholder="98430 00000"
                error={form.formState.errors.phone?.message}
                {...form.register('phone', {
                  required: t('account.phoneRequired'),
                  validate: (v) =>
                    v.replace(/\D/g, '').length === 10 || t('account.phoneInvalid'),
                })}
              />
              <Input
                label={t('account.email')}
                type="email"
                autoComplete="email"
                hint={t('account.emailHint')}
                error={form.formState.errors.email?.message}
                {...form.register('email', {
                  pattern: { value: /^\S+@\S+\.\S+$/, message: t('account.emailInvalid') },
                })}
              />
            </div>
            <Input label={t('account.city')} autoComplete="address-level2" {...form.register('city')} />
          </fieldset>

          <fieldset className="space-y-4 border-t border-line pt-6">
            <legend className="eyebrow mb-3">{t('account.sectionLineage')}</legend>
            <p className="-mt-1 text-xs leading-relaxed text-ink-mute">
              {t('account.lineageHint')}
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label={t('account.gothram')} {...form.register('gothram')}>
                <option value="">{t('account.notKnown')}</option>
                {GOTHRAMS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </Select>
              <Select label={t('account.nakshatram')} {...form.register('nakshatram')}>
                <option value="">{t('account.notKnown')}</option>
                {NAKSHATRAMS.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </Select>
            </div>
          </fieldset>

          <fieldset className="space-y-4 border-t border-line pt-6">
            <legend className="eyebrow mb-3">{t('account.sectionSecurity')}</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label={t('account.password')}
                required
                type="password"
                autoComplete="new-password"
                error={form.formState.errors.password?.message}
                {...form.register('password', {
                  required: t('account.passwordRequired'),
                  minLength: { value: 6, message: t('account.passwordShort') },
                })}
              />
              <Input
                label={t('account.confirmPassword')}
                required
                type="password"
                autoComplete="new-password"
                error={form.formState.errors.confirm?.message}
                {...form.register('confirm', {
                  required: t('account.passwordRequired'),
                  validate: (v) => v === form.getValues('password') || t('account.passwordMismatch'),
                })}
              />
            </div>
          </fieldset>

          <Button
            type="submit"
            size="lg"
            fullWidth
            loading={busy}
            leftIcon={<UserPlus className="h-5 w-5" />}
          >
            {t('account.createAccount')}
          </Button>

          <p className="text-center text-sm text-ink-soft">
            {t('account.haveAccount')}{' '}
            <Link
              to="/signin"
              className="font-semibold text-temple-deep underline decoration-temple-gold decoration-2 underline-offset-4"
            >
              {t('account.signIn')}
            </Link>
          </p>

          <PrototypeNote />
        </form>
      </motion.div>
    </div>
  );
}
