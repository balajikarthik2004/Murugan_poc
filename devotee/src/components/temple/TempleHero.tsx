import { useRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { TEMPLE } from '@shared/index';
import { GopuramIcon, VelIcon } from '@/components/common';
import { useLocalisedField } from '@/hooks';

export const TEMPLE_ASSETS = '/assets/temple/';
const HERO_ASSETS = '/assets/temple/hero/';

/** Gold hairline with a vel at its centre — the section marker used sitewide. */
export function TempleRule() {
  return (
    <div className="temple-rule" aria-hidden="true">
      <VelIcon />
    </div>
  );
}

export function TempleDialog({
  title,
  trigger,
  children,
  wide = false,
}: {
  title: string;
  trigger: (open: () => void) => ReactNode;
  children: ReactNode;
  wide?: boolean;
}) {
  const { t } = useTranslation();
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      {trigger(() => dialog.current?.showModal())}
      <dialog
        ref={dialog}
        className={wide ? 'temple-dialog temple-dialog-wide' : 'temple-dialog'}
        aria-label={title}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onClose={(event) => event.currentTarget.querySelector('video')?.pause()}
      >
        <div className="temple-dialog-panel">
          <div className="temple-dialog-heading">
            <h2>{title}</h2>
            <form method="dialog">
              <button type="submit" aria-label={t('common.close')} autoFocus>
                <X aria-hidden="true" />
              </button>
            </form>
          </div>
          {children}
        </div>
      </dialog>
    </>
  );
}

/**
 * Animated full-viewport hero stage:
 * 0.0–1.0s Background fade in
 * 0.5–1.2s Floating navbar slide down (in Header.tsx)
 * 1.0–1.8s Arch outline draw + Title/subtitle/CTA fade up
 * 1.5–2.8s Golden Vel rises from bottom into the arch apex
 * 3.15–4.2s Bottom status bar & scroll indicator settle in
 */
export function TempleHero({ bottomSlot }: { bottomSlot?: ReactNode }) {
  const { t } = useTranslation();
  const localised = useLocalisedField();
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);

  const skipMotion = Boolean(prefersReducedMotion);
  const fullName = localised(TEMPLE, 'name');
  const words = fullName.split(' ');
  const firstWord = words[0] ?? fullName;
  const restWords = words.slice(1).join(' ');

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#1a2920] pt-24 pb-5 lg:pt-28 lg:pb-7"
      aria-labelledby="temple-title"
    >
      {/* ------------------------------------------------ Layer 1: Background */}
      <motion.div
        style={skipMotion ? undefined : { y: bgY }}
        initial={skipMotion ? false : { opacity: 0, scale: 1.05 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.0, ease: 'easeOut' }}
        className="pointer-events-none absolute inset-0 z-0"
        aria-hidden="true"
      >
        <img
          src={`${HERO_ASSETS}hero-bg.jpg`}
          alt=""
          className="h-full w-full object-cover object-center"
          fetchPriority="high"
        />
        {/* Warm radial glow behind left-center typography for crisp legibility */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 46% 44% at 34% 46%, rgba(255, 248, 232, 0.58) 0%, rgba(255, 248, 232, 0.16) 55%, transparent 80%)',
          }}
        />
        {/* Bottom dark scrim so the status bar & foreground rock anchor cleanly */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to top, rgba(6, 26, 20, 0.84) 0%, rgba(6, 26, 20, 0.35) 24%, transparent 52%)',
          }}
        />
      </motion.div>

      {/* ------------------------------------------------ Main Stage */}
      <div className="relative z-20 mx-auto flex w-full max-w-[82rem] flex-1 flex-col items-center justify-center px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Left/Center: Temple Arch + Vel + Title + CTA */}
        <div className="relative flex w-full max-w-[34rem] flex-col items-center pt-4 text-center lg:ml-[4%] lg:w-[46%] lg:pt-0">
          {/* Decorative SVG Temple Arch framing the title */}
          <svg
            viewBox="0 0 520 330"
            className="pointer-events-none absolute -top-6 left-1/2 h-[20rem] w-[112%] max-w-[34rem] -translate-x-1/2 drop-shadow-[0_0_10px_rgba(255,228,145,0.65)] sm:h-[22rem]"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="heroArchGold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFF8E1" stopOpacity="1" />
                <stop offset="55%" stopColor="#F0BE60" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#D99628" stopOpacity="0" />
              </linearGradient>
            </defs>
            <motion.path
              d="M260 14 C232 48, 198 68, 146 82 C88 98, 42 142, 34 220 L34 316"
              stroke="url(#heroArchGold)"
              strokeWidth="2"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              initial={skipMotion ? false : { strokeDashoffset: 1, opacity: 0 }}
              animate={{ strokeDashoffset: 0, opacity: 1 }}
              transition={{ delay: 0.9, duration: 0.95, ease: 'easeOut' }}
            />
            <motion.path
              d="M260 14 C288 48, 322 68, 374 82 C432 98, 478 142, 486 220 L486 316"
              stroke="url(#heroArchGold)"
              strokeWidth="2"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              initial={skipMotion ? false : { strokeDashoffset: 1, opacity: 0 }}
              animate={{ strokeDashoffset: 0, opacity: 1 }}
              transition={{ delay: 0.9, duration: 0.95, ease: 'easeOut' }}
            />
          </svg>

          {/* Golden Vel rising from the bottom of the screen into the arch apex */}
          <div className="relative z-30 mb-1 flex h-24 items-center justify-center sm:h-28 lg:h-32">
            {!skipMotion && (
              <motion.div
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: [0, 0.75, 0.35], scale: [0.6, 1.15, 1] }}
                transition={{ delay: 2.45, duration: 1.1, ease: 'easeOut' }}
                className="pointer-events-none absolute h-24 w-24 rounded-full bg-[#F0BE60]/45 blur-xl"
                aria-hidden="true"
              />
            )}
            <motion.img
              src={`${HERO_ASSETS}hero-vel.png`}
              alt=""
              aria-hidden="true"
              className="relative h-full w-auto object-contain drop-shadow-[0_8px_22px_rgba(217,150,40,0.75)]"
              initial={
                skipMotion
                  ? false
                  : { y: '75vh', opacity: 0, scale: 0.84 }
              }
              animate={{ y: 0, opacity: 1, scale: 1 }}
              transition={{
                delay: 1.45,
                duration: 1.25,
                ease: [0.16, 1, 0.3, 1],
              }}
            />
          </div>

          {/* Title, Subtitle & Explore CTA */}
          <motion.div
            initial={skipMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-20 flex flex-col items-center"
          >
            <h1
              id="temple-title"
              className="font-display text-[2.45rem] font-semibold leading-[1.05] tracking-tight text-[#102E27] drop-shadow-[0_2px_14px_rgba(255,248,232,0.92)] sm:text-[3.3rem] lg:text-[3.75rem] [&:lang(ta)]:font-tamil"
            >
              <span className="block text-[0.78em] font-medium tracking-normal">{firstWord}</span>
              {restWords && (
                <span className="block">
                  <span className="italic text-[#102E27]">{restWords.split(' ')[0]}</span>{' '}
                  <span className="italic text-[#8C4E0D]">
                    {restWords.split(' ').slice(1).join(' ')}
                  </span>
                </span>
              )}
            </h1>

            <div className="mt-3 flex items-center gap-3 text-[0.95rem] font-medium tracking-wide text-[#1D352B] sm:text-[1.05rem]">
              <span className="h-px w-8 bg-[#BF8128]/80 sm:w-12" aria-hidden="true" />
              <p>{t('landing.tagline')}</p>
              <span className="h-px w-8 bg-[#BF8128]/80 sm:w-12" aria-hidden="true" />
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/temple"
                className="inline-flex items-center gap-2.5 rounded-full border-2 border-[#D99628]/80 bg-[#0B3026] px-6 py-2.5 text-[0.92rem] font-semibold text-[#FFF9EE] shadow-[0_14px_30px_-10px_rgba(11,48,38,0.65)] ring-1 ring-[#0B3026] ring-offset-2 ring-offset-[#F0BE60]/30 transition-all hover:-translate-y-0.5 hover:bg-[#114436] hover:border-[#F0BE60]"
              >
                <GopuramIcon className="h-4 w-4 text-[#F0BE60]" aria-hidden="true" />
                <span>{t('landing.explore')}</span>
                <ArrowRight className="h-4 w-4 text-[#F0BE60]" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ------------------------------------------------ Bottom Status Bar */}
      {bottomSlot && (
        <motion.div
          initial={skipMotion ? false : { y: 34, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 3.15, duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-30 mx-auto mt-3 w-full max-w-[68rem] px-4"
        >
          {bottomSlot}
        </motion.div>
      )}

      {/* ------------------------------------------------ Right Scroll Pill */}
      <motion.div
        initial={skipMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 3.6, duration: 0.7 }}
        className="pointer-events-none absolute right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-2 xl:flex"
        aria-hidden="true"
      >
        <span className="h-8 w-px bg-gradient-to-b from-transparent to-[#F0BE60]/70" />
        <div className="flex h-9 w-5 items-start justify-center rounded-full border border-[#F0BE60]/70 bg-[#0B3026]/55 p-1 backdrop-blur-sm">
          <motion.span
            animate={skipMotion ? undefined : { y: [0, 12, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="h-1.5 w-1.5 rounded-full bg-[#F0BE60]"
          />
        </div>
        <span className="[writing-mode:vertical-rl] text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-[#FFF9EE]/85">
          Scroll
        </span>
        <span className="h-8 w-px bg-gradient-to-t from-transparent to-[#F0BE60]/70" />
      </motion.div>
    </section>
  );
}
