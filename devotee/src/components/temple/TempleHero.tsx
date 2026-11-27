import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ChevronDown, Ticket, Users } from 'lucide-react';
import { TEMPLE, formatNumber } from '@shared/index';
import { getTotalMealsServed } from '@/lib/services';
import { useReducedMotion } from '@/hooks';
import { ButtonLink } from '@/components/ui';
import { TempleLogo } from '@/components/common';

/**
 * Full-screen hero for the 92-ft statue.
 *
 * The scene is drawn entirely in SVG — a dawn sky over Temple Green hills, the
 * statue silhouette in Saffron Gold, and drifting Om glyphs — so the prototype
 * needs no photography. Replace `StatueLayer` with the real hilltop photograph
 * when assets arrive; everything else can stay.
 */
export function TempleHero() {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();

  // Parallax: far layers move least, the foreground most.
  const skyY = useTransform(scrollY, [0, 600], [0, reduced ? 0 : 70]);
  const statueY = useTransform(scrollY, [0, 600], [0, reduced ? 0 : 120]);
  const hillsY = useTransform(scrollY, [0, 600], [0, reduced ? 0 : 190]);
  const contentOpacity = useTransform(scrollY, [0, 340], [1, reduced ? 1 : 0]);

  const meals = useMemo(() => getTotalMealsServed(), []);

  return (
    <section className="relative isolate h-[100svh] min-h-[600px] overflow-hidden bg-temple-deep-900">
      {/* ---------------------------------------------------------- Sky --- */}
      <motion.div className="absolute inset-0" style={{ y: skyY }} aria-hidden>
        {/* Night at the top, dawn gold at the horizon. */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#04150F_0%,#06201A_26%,#0B3026_48%,#12463A_66%,#8A5A1E_86%,#D99628_100%)]" />
        {/* The sun, just breaking over the hill line. */}
        <div className="absolute bottom-[26%] left-1/2 h-[26rem] w-[26rem] -translate-x-1/2 rounded-full bg-temple-gold/25 blur-[90px]" />
        <div className="absolute bottom-[29%] left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-temple-gold-300/40 blur-3xl" />
        {/* Faint starfield, fading out toward the horizon. */}
        <Stars />
      </motion.div>

      {!reduced && <OmParticles />}

      {/* ------------------------------------------------------- Deity --- */}
      {/* The temple's own Murugan artwork, framed and lit like a sannadhi
          panel. On phones it sits low and dimmed behind the copy; from lg it
          moves into its own column beside the headline. */}
      <motion.div
        className="absolute inset-x-0 bottom-[14%] flex justify-center lg:inset-y-0 lg:left-auto lg:right-[6%] lg:items-center"
        style={{ y: statueY }}
        aria-hidden
      >
        <motion.div
          className="relative"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Prabhavali glow behind the panel. */}
          <div className="absolute inset-0 -z-10 scale-[1.45] rounded-[2.5rem] bg-temple-gold/30 blur-[70px]" />
          <div className="h-[32vh] max-h-[20rem] w-[32vh] max-w-[20rem] overflow-hidden rounded-[1.75rem] opacity-30 shadow-float ring-1 ring-temple-gold/50 lg:h-[62vh] lg:max-h-[38rem] lg:w-[62vh] lg:max-w-[38rem] lg:rounded-[2.25rem] lg:opacity-100 lg:ring-2">
            <TempleLogo size="xl" rounded="rounded-none" />
          </div>
        </motion.div>
      </motion.div>

      {/* -------------------------------------------------------- Hills --- */}
      <motion.div className="absolute inset-x-0 bottom-0" style={{ y: hillsY }} aria-hidden>
        <svg viewBox="0 0 1440 340" className="h-[30vh] w-full" preserveAspectRatio="none">
          <path
            d="M0 186 L220 94 L420 172 L640 70 L880 152 L1120 88 L1440 174 L1440 340 L0 340 Z"
            fill="#0B3026"
            opacity="0.92"
          />
          <path
            d="M0 248 L260 172 L520 238 L760 164 L1040 232 L1260 182 L1440 242 L1440 340 L0 340 Z"
            fill="#06201A"
          />
          <path
            d="M0 300 L300 258 L620 296 L900 254 L1200 294 L1440 262 L1440 340 L0 340 Z"
            fill="#04150F"
          />
        </svg>
      </motion.div>

      {/* A soft ivory fade at the very bottom, so the hero resolves into the
          page instead of ending on a hard line. */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ivory to-transparent"
        aria-hidden
      />

      {/* A soft radial scrim under the copy — the statue can sit bright
          behind it without ever costing the headline its contrast. */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(4,21,15,0.72)_0%,rgba(4,21,15,0.45)_42%,transparent_72%)] lg:bg-[radial-gradient(ellipse_at_28%_center,rgba(4,21,15,0.82)_0%,rgba(4,21,15,0.5)_38%,transparent_68%)]"
        aria-hidden
      />

      {/* --------------------------------------------------------- Copy --- */}
      <motion.div
        className="container-wide relative z-10 flex h-full flex-col items-center justify-center pb-28 text-center lg:items-start lg:pb-20 lg:text-left"
        style={{ opacity: contentOpacity }}
      >
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-temple-gold/35 bg-temple-deep-900/40 px-4 py-1.5 text-2xs font-bold uppercase tracking-[0.2em] text-temple-gold-300 backdrop-blur-md sm:text-xs"
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-temple-gold" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-temple-gold" />
          </span>
          {t('home.heroEyebrow')}
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-[18ch] text-balance font-display text-4xl font-bold leading-[1.08] tracking-tight text-ivory drop-shadow-[0_2px_24px_rgba(4,21,15,0.75)] sm:text-6xl lg:text-[4.25rem]"
        >
          {t('home.heroTitle')}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 max-w-[46ch] text-pretty text-sm leading-relaxed text-ivory/80 sm:text-base"
        >
          {t('home.heroSubtitle')}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row"
        >
          <ButtonLink to="/darshan" size="lg" variant="secondary" leftIcon={<Ticket className="h-5 w-5" />}>
            {t('home.heroCtaPrimary')}
          </ButtonLink>
          <ButtonLink
            to="/crowd"
            size="lg"
            variant="outline"
            className="border-ivory/30 bg-ivory/10 text-ivory backdrop-blur-md hover:border-ivory/60 hover:bg-ivory/20"
            leftIcon={<Users className="h-5 w-5" />}
          >
            {t('home.heroCtaSecondary')}
          </ButtonLink>
        </motion.div>

        <motion.dl
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.7 }}
          className="mt-12 grid w-full max-w-lg grid-cols-3 divide-x divide-ivory/15 rounded-2xl border border-ivory/15 bg-temple-deep-900/45 backdrop-blur-md"
        >
          <HeroStat value={String(TEMPLE.statueHeightFt)} unit="ft" label={t('home.statueStat')} />
          <HeroStat value="9" label={t('home.deitiesStat')} />
          <HeroStat
            value={formatNumber(Math.round(meals / 1000))}
            unit="K+"
            label={t('home.mealsStat')}
          />
        </motion.dl>
      </motion.div>

      <motion.div
        className="absolute inset-x-0 bottom-7 z-10 flex flex-col items-center gap-1.5 text-ivory/50"
        animate={reduced ? undefined : { y: [0, 7, 0] }}
        transition={{ repeat: Infinity, duration: 2.6, ease: 'easeInOut' }}
        aria-hidden
      >
        <span className="text-[0.625rem] font-semibold uppercase tracking-[0.22em]">
          {t('home.scrollHint')}
        </span>
        <ChevronDown className="h-4 w-4" />
      </motion.div>
    </section>
  );
}

function HeroStat({ value, unit, label }: { value: string; unit?: string; label: string }) {
  return (
    <div className="flex flex-col items-center px-3 py-4 sm:py-5">
      <dt className="sr-only">{label}</dt>
      <dd className="flex items-baseline gap-0.5 font-display text-3xl font-bold text-temple-gold-300 sm:text-4xl">
        {value}
        {unit && <span className="text-base font-semibold sm:text-lg">{unit}</span>}
      </dd>
      <p className="mt-1.5 max-w-[7.5rem] text-[0.625rem] font-medium leading-tight text-ivory/65 sm:text-2xs">
        {label}
      </p>
    </div>
  );
}

/** Sparse starfield for the upper sky. Deterministic, so it never reflows. */
function Stars() {
  const stars = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        id: i,
        left: `${(i * 2531) % 100}%`,
        top: `${((i * 977) % 46) + 2}%`,
        size: i % 7 === 0 ? 2 : 1,
        opacity: 0.18 + ((i * 13) % 30) / 100,
      })),
    [],
  );

  return (
    <div className="absolute inset-0 overflow-hidden">
      {stars.map((s) => (
        <span
          key={s.id}
          className="absolute rounded-full bg-ivory"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            opacity: s.opacity,
          }}
        />
      ))}
    </div>
  );
}

/** Drifting Om glyphs — the "divine particles" of the brief. */
function OmParticles() {
  const particles = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        left: `${(i * 37 + 11) % 96}%`,
        delay: (i % 7) * 1.4,
        duration: 15 + (i % 5) * 3,
        size: 12 + (i % 4) * 7,
        opacity: 0.1 + (i % 3) * 0.06,
      })),
    [],
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className="absolute font-tamil text-temple-gold-300"
          style={{ left: p.left, fontSize: p.size, opacity: p.opacity }}
          initial={{ y: '105vh' }}
          animate={{ y: '-15vh' }}
          transition={{ repeat: Infinity, duration: p.duration, delay: p.delay, ease: 'linear' }}
        >
          ௐ
        </motion.span>
      ))}
    </div>
  );
}
