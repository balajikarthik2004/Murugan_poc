import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus, Save, Trash2, UserRound } from 'lucide-react';
import { GOTHRAMS, NAKSHATRAMS, activityFor, planFor, type FamilyMember } from '@shared/index';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { useLocalisedField } from '@/hooks';
import { Badge, Button, EmptyState, Input, Modal, Select } from '@/components/ui';
import { dateLocale } from '@/i18n';

interface ProfileForm {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  pincode: string;
  gothram: string;
  nakshatram: string;
  panNumber: string;
}

interface FamilyForm {
  name: string;
  relation: FamilyMember['relation'];
  nakshatram: string;
}

export default function ProfilePage() {
  const { t } = useTranslation();
  const profile = useDevoteeAuthStore((s) => s.profile)!;
  const updateProfile = useDevoteeAuthStore((s) => s.updateProfile);
  const addFamilyMember = useDevoteeAuthStore((s) => s.addFamilyMember);
  const removeFamilyMember = useDevoteeAuthStore((s) => s.removeFamilyMember);
  const localised = useLocalisedField();

  const [addingFamily, setAddingFamily] = useState(false);

  const activity = useMemo(() => activityFor(profile.devoteeId), [profile.devoteeId]);
  const darshanCount = activity.filter((a) => a.kind === 'darshan').length;
  const sevaCount = activity.filter((a) => a.kind === 'seva').length;
  const plan = planFor(profile.membership.tier);

  const form = useForm<ProfileForm>({
    defaultValues: {
      name: profile.name,
      phone: profile.phone,
      email: profile.email ?? '',
      address: profile.address ?? '',
      city: profile.city ?? '',
      pincode: profile.pincode ?? '',
      gothram: profile.gothram ?? '',
      nakshatram: profile.nakshatram ?? '',
      panNumber: profile.panNumber ?? '',
    },
  });

  const familyForm = useForm<FamilyForm>({
    defaultValues: { name: '', relation: 'spouse', nakshatram: '' },
  });

  function onSave(values: ProfileForm) {
    updateProfile({
      name: values.name,
      phone: values.phone,
      email: values.email || undefined,
      address: values.address || undefined,
      city: values.city || undefined,
      pincode: values.pincode || undefined,
      gothram: values.gothram || undefined,
      nakshatram: values.nakshatram || undefined,
      panNumber: values.panNumber ? values.panNumber.toUpperCase() : undefined,
    });
    toast.success(t('account.profileSaved'));
  }

  function onAddFamily(values: FamilyForm) {
    addFamilyMember({
      name: values.name,
      relation: values.relation,
      nakshatram: values.nakshatram || undefined,
    });
    familyForm.reset();
    setAddingFamily(false);
    toast.success(t('account.familyAdded'));
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* omg-devi Profile Summary Card */}
      <section className="omg-card flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
        <div className="flex items-center gap-4">
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#0B2F25] to-[#165B43] text-lg font-extrabold text-[#F0BE60] ring-2 ring-[#C48437]/60">
            {profile.avatarInitials}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="omg-heading text-xl font-bold text-[#0B2F25]">{profile.name}</h1>
              <Badge tone="gold">{localised(plan, 'name')}</Badge>
            </div>
            <p className="mt-0.5 code text-xs text-[#756E65]">
              {profile.devoteeId} · {profile.phone}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl bg-[#FAF6F0] px-4 py-2.5 text-center text-xs">
          <div>
            <span className="num block text-base font-extrabold text-[#0B2F25]">{darshanCount}</span>
            <span className="text-[#756E65]">{t('hub.dash.darshans')}</span>
          </div>
          <span className="h-6 w-px bg-[#E8E2D5]" aria-hidden />
          <div>
            <span className="num block text-base font-extrabold text-[#0B2F25]">{sevaCount}</span>
            <span className="text-[#756E65]">{t('hub.dash.poojas')}</span>
          </div>
          <span className="h-6 w-px bg-[#E8E2D5]" aria-hidden />
          <div>
            <span className="num block text-base font-extrabold text-[#0B2F25]">
              {profile.family.length}
            </span>
            <span className="text-[#756E65]">{t('account.familyTitle')}</span>
          </div>
        </div>
      </section>

      <form onSubmit={form.handleSubmit(onSave)} className="space-y-5" noValidate>
        <section className="omg-card p-5">
          <h2 className="omg-heading mb-4 text-base font-bold text-[#0B2F25]">
            {t('account.sectionYou')}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={t('account.fullName')}
              required
              error={form.formState.errors.name?.message}
              {...form.register('name', { required: t('account.nameRequired') })}
            />
            <Input
              label={t('account.phone')}
              required
              type="tel"
              inputMode="numeric"
              error={form.formState.errors.phone?.message}
              {...form.register('phone', {
                required: t('account.phoneRequired'),
                validate: (v) => v.replace(/\D/g, '').length === 10 || t('account.phoneInvalid'),
              })}
            />
            <Input
              label={t('account.email')}
              type="email"
              error={form.formState.errors.email?.message}
              {...form.register('email', {
                pattern: { value: /^\S+@\S+\.\S+$/, message: t('account.emailInvalid') },
              })}
            />
            <Input label={t('account.city')} {...form.register('city')} />
            <Input label={t('account.address')} className="sm:col-span-2" {...form.register('address')} />
            <Input label={t('account.pincode')} inputMode="numeric" {...form.register('pincode')} />
          </div>
        </section>

        <section className="omg-card p-5">
          <h2 className="omg-heading mb-1 text-base font-bold text-[#0B2F25]">
            {t('account.sectionLineage')}
          </h2>
          <p className="mb-4 text-xs leading-relaxed text-[#756E65]">{t('account.lineageHint')}</p>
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
        </section>

        <section className="omg-card p-5">
          <h2 className="omg-heading mb-1 text-base font-bold text-[#0B2F25]">
            {t('account.sectionTax')}
          </h2>
          <p className="mb-4 text-xs leading-relaxed text-[#756E65]">{t('account.panHint')}</p>
          <Input
            label={t('account.pan')}
            placeholder="ABCDE1234F"
            className="sm:max-w-xs"
            error={form.formState.errors.panNumber?.message}
            {...form.register('panNumber', {
              pattern: {
                value: /^[A-Za-z]{5}[0-9]{4}[A-Za-z]$/,
                message: t('account.panInvalid'),
              },
            })}
          />
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#756E65]">
            {t('account.memberSinceLong', {
              date: profile.joinedAt.toLocaleDateString(dateLocale, {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              }),
            })}
          </p>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-[#0B2F25] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#0D3B2E]"
          >
            <Save className="h-4 w-4 text-[#F0BE60]" aria-hidden />
            {t('account.saveChanges')}
          </button>
        </div>
      </form>

      {/* ---------------------------------------------------------- Family */}
      <section className="omg-card p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="omg-heading text-base font-bold text-[#0B2F25]">
              {t('account.familyTitle')}
            </h2>
            <p className="mt-0.5 text-xs text-[#756E65]">{t('account.familyBlurb')}</p>
          </div>
          <button
            type="button"
            onClick={() => setAddingFamily(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E2D5] bg-[#FAF6F0] px-3.5 py-1.5 text-xs font-bold text-[#0B2F25] hover:border-[#C48437]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden />
            {t('account.addMember')}
          </button>
        </div>

        {profile.family.length === 0 ? (
          <EmptyState
            icon={<UserRound className="h-6 w-6" />}
            title={t('account.noFamily')}
            body={t('account.noFamilyBody')}
          />
        ) : (
          <ul className="divide-y divide-[#E8E2D5]">
            {profile.family.map((member) => (
              <li key={member.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#FAF6F0] num text-xs font-bold text-[#0B2F25]">
                  {member.name.slice(0, 2).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-[#0B2F25]">{member.name}</span>
                  {member.nakshatram && (
                    <span className="block text-xs text-[#756E65]">{member.nakshatram}</span>
                  )}
                </span>
                <Badge tone="neutral">{t(`account.relation.${member.relation}`)}</Badge>
                <button
                  type="button"
                  onClick={() => removeFamilyMember(member.id)}
                  aria-label={t('account.removeMember', { name: member.name })}
                  className="rounded-lg p-2 text-[#756E65] transition-colors hover:bg-[#FDECEA] hover:text-[#B51F19]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Modal
        open={addingFamily}
        onClose={() => setAddingFamily(false)}
        title={t('account.addMember')}
      >
        <form onSubmit={familyForm.handleSubmit(onAddFamily)} className="space-y-4" noValidate>
          <Input
            label={t('account.fullName')}
            required
            error={familyForm.formState.errors.name?.message}
            {...familyForm.register('name', { required: t('account.nameRequired') })}
          />
          <Select label={t('account.relationLabel')} required {...familyForm.register('relation')}>
            {(['spouse', 'son', 'daughter', 'father', 'mother', 'other'] as const).map((r) => (
              <option key={r} value={r}>
                {t(`account.relation.${r}`)}
              </option>
            ))}
          </Select>
          <Select label={t('account.nakshatram')} {...familyForm.register('nakshatram')}>
            <option value="">{t('account.notKnown')}</option>
            {NAKSHATRAMS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </Select>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" fullWidth onClick={() => setAddingFamily(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" fullWidth>
              {t('account.addMember')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
