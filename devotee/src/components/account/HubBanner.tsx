import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { TEMPLE_ASSETS } from '@/components/temple/TempleHero';
import { cn } from '@/lib/cn';

/**
 * Reusable omg-devi style header banner for inner /account/* pages.
 * - `dark`: deep #0B2F25 forest banner with subtle temple photo fade & gold pill badge (My Journey / Darshan style).
 * - `light`: warm cream/gold gradient banner with faded temple artwork on the right (Pooja / Donations / Store style).
 */
export function HubBanner({
  variant = 'light',
  eyebrow,
  title,
  subtitle,
  backTo,
  backLabel,
  right,
  children,
}: {
  variant?: 'dark' | 'light';
  eyebrow?: string;
  title: string;
  subtitle?: string;
  backTo?: string;
  backLabel?: string;
  right?: ReactNode;
  children?: ReactNode;
}) {
  const dark = variant === 'dark';

  return (
    <section
      className={cn(
        'relative overflow-hidden rounded-[19px] border px-5 py-6 sm:px-7 sm:py-7',
        dark
          ? 'border-[#D99628]/35 bg-gradient-to-br from-[#0F3F31] via-[#0B2F25] to-[#072019] text-white shadow-[0_18px_40px_-18px_rgba(11,47,37,0.6)]'
          : 'border-[#E2D4B7] bg-gradient-to-br from-[#FFFDF8] via-[#FBF4E5] to-[#F3E4C6] text-[#0B2F25] shadow-[0_12px_30px_-20px_rgba(196,132,55,0.45)]',
      )}
    >
      {/* Subtle golden glow accent */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full"
        style={{
          background: dark
            ? 'radial-gradient(circle, rgba(240,190,96,0.16) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(217,150,40,0.12) 0%, transparent 70%)',
        }}
      />
      {/* Seamless faded temple background on the right */}
      <div
        className="pointer-events-none absolute inset-y-0 right-0 w-[62%] overflow-hidden"
        aria-hidden
        style={{
          WebkitMaskImage:
            'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.45) 36%, #000 78%, #000 100%)',
          maskImage:
            'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.45) 36%, #000 78%, #000 100%)',
        }}
      >
        <img
          src={`${TEMPLE_ASSETS}hero-temple.png`}
          alt=""
          className={cn(
            'h-full w-full object-cover object-[center_28%]',
            dark ? 'opacity-50' : 'opacity-45',
          )}
        />
        <div
          className="absolute inset-0"
          style={{
            background: dark
              ? 'linear-gradient(90deg, rgba(11,47,37,0.85) 0%, rgba(11,47,37,0.35) 55%, rgba(11,47,37,0.18) 100%)'
              : 'linear-gradient(90deg, rgba(251,244,229,0.9) 0%, rgba(251,244,229,0.35) 55%, rgba(243,228,198,0.15) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2.5">
            {backTo && (
              <Link
                to={backTo}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
                  dark
                    ? 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                    : 'border-[#E8E2D5] bg-white text-[#0B2F25] hover:border-[#C48437]',
                )}
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
                {backLabel}
              </Link>
            )}
            {eyebrow && (
              <span
                className={cn(
                  'inline-flex items-center rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em]',
                  dark
                    ? 'border border-[#C48437]/40 bg-[#C48437]/20 text-[#F5C56D]'
                    : 'border border-[#C48437]/30 bg-[#FFF8EB] text-[#C48437]',
                )}
              >
                {eyebrow}
              </span>
            )}
          </div>

          <h1
            className={cn(
              'omg-heading mt-2.5 text-2xl font-bold sm:text-[1.75rem]',
              dark ? 'text-white' : 'text-[#0B2F25]',
            )}
          >
            {title}
          </h1>
          {subtitle && (
            <p
              className={cn(
                'mt-1.5 text-sm leading-relaxed',
                dark ? 'text-white/80' : 'text-[#635D55]',
              )}
            >
              {subtitle}
            </p>
          )}
          {children && <div className="mt-4">{children}</div>}
        </div>

        {right && <div className="relative z-10 shrink-0">{right}</div>}
      </div>
    </section>
  );
}
