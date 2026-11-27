import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, LogIn, LogOut } from 'lucide-react';
import { planFor } from '@shared/index';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { useLocalisedField } from '@/hooks';
import { ACCOUNT_NAV } from '@/components/account/AccountShell';
import { ButtonLink } from '@/components/ui';
import { cn } from '@/lib/cn';

/**
 * Header account control: a sign-in link when signed out, and an avatar menu
 * carrying the full account navigation when signed in.
 */
export function AccountButton() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const profile = useDevoteeAuthStore((s) => s.profile);
  const signOut = useDevoteeAuthStore((s) => s.signOut);
  const localised = useLocalisedField();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!profile) {
    return (
      <ButtonLink
        to="/signin"
        size="sm"
        variant="outline"
        className="hidden sm:inline-flex"
        leftIcon={<LogIn className="h-4 w-4" />}
      >
        {t('account.signIn')}
      </ButtonLink>
    );
  }

  const plan = planFor(profile.membership.tier);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t('account.myAccount')}
        className={cn(
          'flex items-center gap-1.5 rounded-xl border px-1.5 py-1 transition-colors',
          open ? 'border-temple-gold bg-temple-gold-100' : 'border-line hover:bg-ivory-lo',
        )}
      >
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-temple-deep font-mono text-2xs font-bold text-temple-gold-300">
          {profile.avatarInitials}
        </span>
        <ChevronDown
          className={cn('h-3.5 w-3.5 text-ink-mute transition-transform', open && 'rotate-180')}
          aria-hidden
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-line bg-ivory-hi shadow-float"
          >
            <div className="border-b border-line bg-ivory-lo px-4 py-3">
              <p className="truncate text-sm font-semibold text-temple-deep">{profile.name}</p>
              <p className="mt-0.5 font-mono text-2xs text-ink-mute">{profile.devoteeId}</p>
              <p className="mt-1.5 text-2xs font-bold uppercase tracking-wider text-temple-gold-700">
                {localised(plan, 'name')}
              </p>
            </div>

            <ul className="p-1.5">
              {ACCOUNT_NAV.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    role="menuitem"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-ivory-lo hover:text-temple-deep"
                  >
                    <item.Icon className="h-4 w-4 shrink-0 text-ink-mute" aria-hidden />
                    {t(item.key)}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="border-t border-line p-1.5">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  signOut();
                  setOpen(false);
                  navigate('/');
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-temple-crimson-700 transition-colors hover:bg-temple-crimson-100"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden />
                {t('account.signOut')}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


