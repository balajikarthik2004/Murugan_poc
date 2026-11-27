import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus, Save, Trash2, UserRound } from 'lucide-react';
import { GOTHRAMS, NAKSHATRAMS, type FamilyMember } from '@shared/index';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { Badge, Button, Card, CardTitle, EmptyState, Input, Modal, Select } from '@/components/ui';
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

/** Profile details, lineage, family members and PAN for 80G receipts. */
export default function ProfilePage() {
  const { t } = useTranslation();
  const profile = useDevoteeAuthStore((s) => s.profile)!;
  const updateProfile = useDevoteeAuthStore((s) => s.updateProfile);
  const addFamilyMember = useDevoteeAuthStore((s) => s.addFamilyMember);
  const removeFamilyMember = useDevoteeAuthStore((s) => s.removeFamilyMember);

  const [addingFamily, setAddingFamily] = useState(false);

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
    <div className="space-y-6">
      <form onSubmit={form.handleSubmit(onSave)} className="space-y-6" noValidate>
        <Card>
          <CardTitle className="mb-5">{t('account.sectionYou')}</CardTitle>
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
        </Card>

        <Card>
          <CardTitle className="mb-1">{t('account.sectionLineage')}</CardTitle>
          <p className="mb-5 text-xs leading-relaxed text-ink-mute">{t('account.lineageHint')}</p>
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
        </Card>

        <Card>
          <CardTitle className="mb-1">{t('account.sectionTax')}</CardTitle>
          <p className="mb-5 text-xs leading-relaxed text-ink-mute">{t('account.panHint')}</p>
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
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-ink-mute">
            {t('account.memberSinceLong', {
              date: profile.joinedAt.toLocaleDateString(dateLocale, {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              }),
            })}
          </p>
          <Button type="submit" leftIcon={<Save className="h-4 w-4" />}>
            {t('account.saveChanges')}
          </Button>
        </div>
      </form>

      {/* ---------------------------------------------------------- Family */}
      <Card>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <CardTitle>{t('account.familyTitle')}</CardTitle>
            <p className="mt-1 text-xs text-ink-mute">{t('account.familyBlurb')}</p>
          </div>
          <Button
            size="sm"
            variant="outline"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setAddingFamily(true)}
          >
            {t('account.addMember')}
          </Button>
        </div>

        {profile.family.length === 0 ? (
          <EmptyState
            icon={<UserRound className="h-6 w-6" />}
            title={t('account.noFamily')}
            body={t('account.noFamilyBody')}
          />
        ) : (
          <ul className="divide-y divide-line">
            {profile.family.map((member) => (
              <li key={member.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ivory-lo font-mono text-2xs font-bold text-temple-deep">
                  {member.name.slice(0, 2).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-ink">{member.name}</span>
                  {member.nakshatram && (
                    <span className="block text-2xs text-ink-mute">{member.nakshatram}</span>
                  )}
                </span>
                <Badge tone="neutral">{t(`account.relation.${member.relation}`)}</Badge>
                <button
                  type="button"
                  onClick={() => removeFamilyMember(member.id)}
                  aria-label={t('account.removeMember', { name: member.name })}
                  className="rounded-lg p-2 text-ink-mute transition-colors hover:bg-temple-crimson-100 hover:text-temple-crimson-700"
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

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
