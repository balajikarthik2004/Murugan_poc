import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LogIn } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';

/**
 * Header account control:
 * - Signed out: gold "Sign in" pill linking to /signin.
 * - Signed in: devotee's initials + name pill linking straight to /account.
 */
export function AccountButton({ compactOnSmallScreens = false }: { compactOnSmallScreens?: boolean }) {
  const { t } = useTranslation();
  const profile = useDevoteeAuthStore((s) => s.profile);

  if (!profile) {
    return (
      <Link
        to="/signin"
        aria-label={t('account.signIn')}
        className={cn(
          'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#F0BE60] px-3.5 py-2 text-[0.8125rem] font-bold text-[#102E27] shadow-[0_6px_16px_-8px_rgba(191,129,40,0.65)] transition-all hover:brightness-95 sm:px-4',
          compactOnSmallScreens && 'max-[360px]:min-h-9 max-[360px]:px-2.5',
        )}
      >
        <LogIn className="h-3.5 w-3.5" aria-hidden />
        <span className={compactOnSmallScreens ? 'max-[360px]:hidden' : undefined}>{t('account.signIn')}</span>
      </Link>
    );
  }

  return (
    <Link
      to="/account"
      aria-label={t('account.myAccount')}
      className="inline-flex items-center gap-2 rounded-full border border-[#E5DAC9] bg-[#FBF6EE] py-1 pl-1 pr-3 text-[0.8125rem] font-semibold text-[#102E27] transition-colors hover:border-[#BF8128] hover:bg-[#F6E5DD]/60 sm:pr-3.5"
    >
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#042A20] num text-[0.6875rem] font-bold text-[#F0BE60]">
        {profile.avatarInitials}
      </span>
      <span className="hidden max-w-[10rem] truncate sm:inline">{profile.name}</span>
    </Link>
  );
}
