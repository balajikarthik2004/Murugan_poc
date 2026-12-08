import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Accessibility, Check, Globe, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import type { DensityLevel } from '@shared/index';
import { DENSITY_COLORS, formatNumber } from '@shared/index';
import { LANGUAGES } from '@/i18n';
import { useLanguage } from '@/hooks';
import { usePrefsStore } from '@/store/prefsStore';
import { cn } from '@/lib/cn';
import { KolamDivider } from './TempleIcons';

export * from './TempleIcons';
export * from './TempleLogo';

/* ------------------------------------------------------- LanguageSwitcher */

export function LanguageSwitcher({
  compact = false,
  className,
  inline = false,
}: {
  compact?: boolean;
  className?: string;
  inline?: boolean;
} = {}) {
  const { t } = useTranslation();
  const { language, setLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const current = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];

  if (inline && language !== 'hi') {
    return (
      <div
        role="group"
        aria-label={t('a11y.language')}
        className={cn(
          'inline-flex items-center gap-0.5 rounded-full border border-[#E6DCCB] bg-[#FBF6EE] p-0.5 shadow-2xs',
          className,
        )}
      >
        {LANGUAGES.filter(({ code }) => code !== 'hi').map(({ code, nativeLabel }) => (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={language === code}
            onClick={() => setLanguage(code)}
            className={cn(
              'rounded-full px-3 py-1 text-xs font-bold leading-[1.3] transition-colors',
              language === code
                ? 'bg-[#042A20] text-[#FFF9EE]'
                : 'text-[#102E27] hover:bg-[#F6E5DD]/60',
            )}
          >
            {code === 'en' ? 'EN' : nativeLabel}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('a11y.language')}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-xl border border-line bg-white/80 px-2.5 py-1.5 text-xs font-semibold',
          'text-temple-deep transition-all hover:bg-ivory-lo hover:border-temple-gold/40 shadow-2xs',
          compact && 'px-2 py-1.5',
          className,
        )}
      >
        <Globe className="h-4 w-4 text-temple-gold-700" aria-hidden />
        {!compact && <span className="hidden sm:inline">{current.nativeLabel}</span>}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} aria-hidden />
          <ul
            role="listbox"
            aria-label={t('a11y.language')}
            className="absolute right-0 z-20 mt-1 w-40 overflow-hidden rounded-xl border border-line bg-white py-1 shadow-lift"
          >
            {LANGUAGES.map((lang) => (
              <li key={lang.code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={lang.code === language}
                  onClick={() => {
                    setLanguage(lang.code);
                    setOpen(false);
                  }}
                  className="flex w-full items-center justify-between px-3 py-2 text-left text-sm text-charcoal hover:bg-temple-gold/10"
                >
                  <span>{lang.nativeLabel}</span>
                  {lang.code === language && (
                    <Check className="h-4 w-4 text-temple-gold" aria-hidden />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/* ---------------------------------------------------- AccessibilityMenu */

export function AccessibilityMenu({ className }: { className?: string } = {}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const highContrast = usePrefsStore((s) => s.highContrast);
  const largeText = usePrefsStore((s) => s.largeText);
  const toggleContrast = usePrefsStore((s) => s.toggleContrast);
  const toggleLargeText = usePrefsStore((s) => s.toggleLargeText);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={t('a11y.accessibility')}
        className={cn(
          'inline-flex items-center rounded-xl border border-line bg-white/80 p-2 text-temple-deep transition-all hover:bg-ivory-lo hover:border-temple-gold/40 shadow-2xs',
          className,
        )}
      >
        <Accessibility className="h-4 w-4 text-temple-deep" aria-hidden />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} aria-hidden />
          <div className="absolute right-0 z-20 mt-1 w-56 rounded-xl border border-line bg-white p-2 shadow-lift">
            <ToggleRow
              label={t('a11y.highContrast')}
              checked={highContrast}
              onChange={toggleContrast}
            />
            <ToggleRow
              label={t('a11y.largeText')}
              checked={largeText}
              onChange={toggleLargeText}
            />
          </div>
        </>
      )}
    </div>
  );
}

export function ToggleRow({
  label,
  checked,
  onChange,
  description,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
  description?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className="flex w-full items-center justify-between gap-3 rounded px-2.5 py-2 text-left hover:bg-temple-gold/10"
    >
      <span>
        <span className="block text-sm font-medium text-charcoal">{label}</span>
        {description && <span className="block text-xs text-slate">{description}</span>}
      </span>
      <span
        className={cn(
          'relative h-5 w-9 shrink-0 rounded-full transition-colors',
          checked ? 'bg-temple-green' : 'bg-slate/30',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-[1.125rem]' : 'translate-x-0.5',
          )}
        />
      </span>
    </button>
  );
}

/* -------------------------------------------------------------- CrowdMeter */

export function CrowdMeter({
  level,
  count,
  showCount = true,
  size = 'md',
}: {
  level: DensityLevel;
  count?: number;
  showCount?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const { t } = useTranslation();
  const steps: DensityLevel[] = ['low', 'moderate', 'high', 'critical'];
  const activeIndex = steps.indexOf(level);
  const barHeight = { sm: 'h-1.5', md: 'h-2', lg: 'h-2.5' }[size];

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <span
          className="inline-block h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: DENSITY_COLORS[level] }}
          aria-hidden
        />
        <span className="text-sm font-semibold" style={{ color: DENSITY_COLORS[level] }}>
          {t(`density.${level}`)}
        </span>
        {showCount && typeof count === 'number' && (
          <span className="text-sm text-slate">· {formatNumber(count)}</span>
        )}
      </div>
      <div
        className={cn('flex gap-1', barHeight)}
        role="meter"
        aria-valuenow={activeIndex + 1}
        aria-valuemin={1}
        aria-valuemax={4}
        aria-label={`${t('a11y.crowdLevelIs')} ${t(`density.${level}`)}`}
      >
        {steps.map((step, index) => (
          <span
            key={step}
            className={cn('flex-1 rounded-full transition-colors', barHeight)}
            style={{
              backgroundColor:
                index <= activeIndex ? DENSITY_COLORS[level] : 'rgba(11, 47, 37, 0.1)',
            }}
          />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ TrendArrow */

export function TrendArrow({ trend }: { trend: 'rising' | 'falling' | 'steady' }) {
  const { t } = useTranslation();
  if (trend === 'rising') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-temple-crimson">
        <TrendingUp className="h-3.5 w-3.5" aria-hidden />
        {t('crowd.trendRising')}
      </span>
    );
  }
  if (trend === 'falling') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-temple-green">
        <TrendingDown className="h-3.5 w-3.5" aria-hidden />
        {t('crowd.trendFalling')}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate">
      <Minus className="h-3.5 w-3.5" aria-hidden />
      {t('crowd.trendSteady')}
    </span>
  );
}

/* ---------------------------------------------------------- SectionTitle */

export function SectionTitle({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'center' | 'left';
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-2',
        align === 'center' ? 'items-center text-center' : 'items-start text-left',
        className,
      )}
    >
      {eyebrow && (
        <span className="text-xs font-bold uppercase tracking-[0.18em] text-temple-saffron">
          {eyebrow}
        </span>
      )}
      <h2 className="text-balance font-display text-2xl font-bold tracking-tight text-maroon sm:text-3xl">{title}</h2>
      {align === 'center' && <KolamDivider className="h-4 w-28 text-temple-gold" />}
      {subtitle && <p className="max-w-2xl text-sm text-slate sm:text-base">{subtitle}</p>}
    </div>
  );
}

/* ------------------------------------------------------------- PageHeader */

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="border-b border-sand/20 bg-maroon-gradient">
      <div className="container-page flex flex-col gap-3 py-8 sm:flex-row sm:items-end sm:justify-between sm:py-10">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-bold tracking-tight text-ivory sm:text-3xl">{title}</h1>
          {subtitle && <p className="max-w-2xl text-sm text-ivory/80">{subtitle}</p>}
        </div>
        {action}
      </div>
    </div>
  );
}

/* --------------------------------------------------------- PrototypeNote */

export function PrototypeNote({ className }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <p className={cn('text-center text-xs text-slate', className)}>{t('common.prototypeNotice')}</p>
  );
}
