import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  cubicBezier,
  easeInOut,
  easeOut,
  type MotionValue,
} from 'framer-motion';
import { ArrowDown, ArrowRight, X } from 'lucide-react';
import { TEMPLE } from '@shared/index';
import { VelIcon } from '@/components/common';
import { useLocalisedField, useMediaQuery } from '@/hooks';
import './TempleHero.css';

export const TEMPLE_ASSETS = '/assets/temple/';
const SCENE_ASSETS = `${TEMPLE_ASSETS}hero/cinematic/`;

const scenePhases = {
  turnStart: 0.1,
  turnEnd: 0.31,
  contact: 0.36,
  muruganStart: 0.58,
  landscapeEnd: 0.61,
  transferEnd: 0.76,
  flightStart: 0.79,
  perch: 0.975,
} as const;

const velTurnEase = cubicBezier(0.34, 0.18, 0.66, 0.82);
const velTurn = 360;

function useHeroScrollBoundary(
  runway: RefObject<HTMLDivElement>,
  progress: MotionValue<number>,
  hasWatched: boolean,
  markWatched: (watched: boolean) => void,
) {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const range = runway.current;
    const track = range?.parentElement;
    const stage = track?.querySelector<HTMLElement>('.cinematic-stage');
    if (!range || !stage || reducedMotion || hasWatched) return;

    let hash = window.location.hash;
    let followingAnchor = Boolean(hash);
    let hasPassedHero = range.getBoundingClientRect().bottom < 0;

    function keepHeroInView() {
      if (!range || !stage) return;
      const nextHash = window.location.hash;
      if (nextHash !== hash) {
        hash = nextHash;
        followingAnchor = Boolean(hash);
      }

      const end = range.getBoundingClientRect().bottom;
      if (progress.get() >= 1 && stage.getBoundingClientRect().top < -1) {
        markWatched(true);
        return;
      }

      if (end > 1) {
        hasPassedHero = false;
        // Returning to the start re-arms the sequence after a section jump.
        if (window.scrollY <= 1) followingAnchor = false;
        return;
      }

      const focused = document.activeElement;
      const focusedBelowHero = focused && Boolean(stage.compareDocumentPosition(focused) & Node.DOCUMENT_POSITION_FOLLOWING)
        && !stage.contains(focused);
      if (followingAnchor || focusedBelowHero || progress.get() >= 1
        || getComputedStyle(stage).position !== 'sticky'
        || !stage.querySelector('.cinematic-animated[data-ready="true"]')) {
        if (end < -1) hasPassedHero = true;
        return;
      }

      if (!hasPassedHero && end < -0.5) {
        window.scrollTo({ top: window.scrollY + end, behavior: 'instant' });
      }
    }

    function allowSectionLink(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>('a[href]');
      if (!link?.hash || link.pathname !== window.location.pathname
        || link.origin !== window.location.origin || event.metaKey || event.ctrlKey
        || event.shiftKey || event.altKey) return;
      followingAnchor = true;
    }

    window.addEventListener('scroll', keepHeroInView, { passive: true });
    document.addEventListener('click', allowSectionLink, true);
    return () => {
      window.removeEventListener('scroll', keepHeroInView);
      document.removeEventListener('click', allowSectionLink, true);
    };
  }, [hasWatched, markWatched, progress, reducedMotion, runway]);
}

function useSceneProgress(scrollProgress: MotionValue<number>, hasWatched: boolean) {
  const reducedMotion = useReducedMotion();
  const progress = useMotionValue(0);

  useEffect(() => {
    if (hasWatched) {
      progress.set(1);
      return;
    }
    if (reducedMotion) return;
    let frame: number | null = null;
    let lastTime = 0;

    // Cap the pace of the reveals even when a wheel or touch gesture spans the whole runway.
    function advance(now: number) {
      const elapsed = Math.max(0, Math.min(now - lastTime, 50)) / 1000;
      lastTime = now;
      const current = progress.get();
      const target = scrollProgress.get();
      const distance = target - current;

      if (Math.abs(distance) < 0.0005) {
        progress.set(target);
        frame = null;
        return;
      }

      let speed = 0.58;
      if (current >= scenePhases.contact && current < scenePhases.perch) {
        speed = current < scenePhases.muruganStart ? 0.24 : 0.15;
      }
      const easedStep = Math.abs(distance) * (1 - Math.exp(-10 * elapsed));
      progress.set(current + Math.sign(distance) * Math.min(easedStep, speed * elapsed));
      frame = requestAnimationFrame(advance);
    }

    function start() {
      if (frame !== null) return;
      lastTime = performance.now();
      frame = requestAnimationFrame(advance);
    }

    const unsubscribe = scrollProgress.on('change', start);
    start();
    return () => {
      unsubscribe();
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [hasWatched, progress, reducedMotion, scrollProgress]);

  return progress;
}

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

function cubic(t: number, start: number, first: number, second: number, end: number) {
  const remaining = 1 - t;
  return remaining ** 3 * start + 3 * remaining ** 2 * t * first
    + 3 * remaining * t ** 2 * second + t ** 3 * end;
}

function AnimatedScene({ progress }: { progress: MotionValue<number> }) {
  const layers = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const mobile = useMediaQuery('(max-width: 960px), (max-aspect-ratio: 1/1)');
  const { turnStart, turnEnd, contact, muruganStart, landscapeEnd, transferEnd, flightStart, perch } = scenePhases;
  const landingX = mobile ? '100%' : '-70%';
  // The shaft sits behind the middle of the fingers in the standing cutout.
  const gripX = '16%';

  useEffect(() => {
    const images = Array.from(layers.current?.querySelectorAll('img') ?? []);
    let mounted = true;
    void Promise.all(images.map((image) => image.decode())).then(() => {
      if (mounted) setReady(true);
    }).catch(() => {
      // The approved poster stays in view if any animation layer fails to load.
    });
    return () => { mounted = false; };
  }, []);

  const velX = useTransform(
    progress,
    [0, turnStart, 0.24, contact, landscapeEnd, transferEnd],
    mobile
      ? ['325%', '301%', '285%', landingX, landingX, gripX]
      : ['-20%', '-38%', '-109%', landingX, landingX, gripX],
  );
  const velY = useTransform(
    progress,
    [0, 0.055, turnStart, turnEnd, contact, 0.38, 0.42, landscapeEnd, 0.67, transferEnd],
    ['132%', '52%', '7%', '-8%', '0%', '1.2%', '0%', '0%', '-8%', '0%'],
  );
  const velAngle = useTransform(
    progress,
    [0, turnStart, turnEnd, contact, 0.39, landscapeEnd, transferEnd],
    [0, 0, velTurn, velTurn + 4, velTurn + 2, velTurn + 2, velTurn - 2],
    { ease: [easeOut, velTurnEase, easeOut, easeOut, easeOut, easeInOut] },
  );
  const dust = useTransform(progress, [contact, 0.41, 0.55], [0, 0.72, 0]);
  const dustY = useTransform(progress, [contact, 0.55], [9, -12]);
  const contactLight = useTransform(progress, [contact, 0.39, 0.5, landscapeEnd], [0, 1, 0.82, 0]);
  const lightScale = useTransform(progress, [contact, 0.55], [0.48, 1.12], { ease: easeOut });
  const firstRingScale = useTransform(progress, [contact, 0.57], [0.1, 1], { ease: easeOut });
  const firstRingOpacity = useTransform(progress, [contact, 0.385, 0.52, 0.6], [0, 1, 0.9, 0]);
  const secondRingScale = useTransform(progress, [0.39, 0.63], [0.08, 0.87], { ease: easeOut });
  const secondRingOpacity = useTransform(progress, [0.39, 0.43, 0.56, 0.63], [0, 1, 0.87, 0]);

  const landscapeRadius = useTransform(progress, [contact, landscapeEnd], ['0%', '104%'], { ease: easeInOut });
  const landscapeMask = useTransform(landscapeRadius, (radius) =>
    `radial-gradient(circle at var(--hero-impact-x) var(--hero-impact-y), black ${radius}, transparent calc(${radius} + 13%))`,
  );
  const landscapeOpacity = useTransform(progress, [contact, 0.42], [0, 1]);
  const murugan = useTransform(progress, [muruganStart, transferEnd], [0, 1], { ease: easeInOut });

  const flight = useTransform(progress, [flightStart, perch], [0, 1], { ease: easeInOut });
  const flyX = useTransform(flight, (p) => `${cubic(p, 108, 82, 23, 0) * (mobile ? 0.57 : 1)}%`);
  const flyY = useTransform(flight, (p) => `${cubic(p, -110, -138, -36, 0) * (mobile ? 0.59 : 1)}%`);
  const flyAngle = useTransform(flight, [0, 0.4, 1], [-6, -2, 0]);
  const flying = useTransform(flight, [0, 0.2, 0.84, 1], [0, 1, 1, 0]);
  const resting = useTransform(flight, [0.84, 1], [0, 1]);

  return (
    <div ref={layers} className="cinematic-animated" data-ready={ready}>
      <img className="cinematic-predawn" src={`${SCENE_ASSETS}dawn-plate.webp`} alt="" decoding="async" />
      <motion.img
        className="cinematic-dawn"
        src={`${SCENE_ASSETS}dawn-plate.webp`}
        style={{ maskImage: landscapeMask, opacity: landscapeOpacity }}
        alt=""
        decoding="async"
      />
      <div className="cinematic-impact">
        <motion.span className="cinematic-light" style={{ opacity: contactLight, scale: lightScale }} />
        <motion.span className="cinematic-ripple" style={{ opacity: firstRingOpacity, scale: firstRingScale }} />
        <motion.span className="cinematic-ripple" style={{ opacity: secondRingOpacity, scale: secondRingScale }} />
      </div>
      <motion.span className="cinematic-dust" style={{ opacity: dust, y: dustY }} />
      <motion.span className="cinematic-figure-shadow" style={{ opacity: murugan }} />
      <motion.span className="cinematic-bird-shadow" style={{ opacity: resting }} />
      <motion.img
        className="cinematic-vel"
        src={`${SCENE_ASSETS}vel-landing.webp`}
        style={{ x: velX, y: velY, rotate: velAngle }}
        alt=""
        decoding="async"
      />
      <motion.img
        className="cinematic-murugan"
        src={`${SCENE_ASSETS}murugan-standing.webp`}
        style={{ opacity: murugan }}
        alt=""
        decoding="async"
      />
      <motion.img
        className="cinematic-flight"
        src={`${SCENE_ASSETS}peacock-flight.webp`}
        style={{ x: flyX, y: flyY, rotate: flyAngle, opacity: flying }}
        alt=""
        decoding="async"
      />
      <motion.img
        className="cinematic-peacock"
        src={`${SCENE_ASSETS}peacock-rest.webp`}
        style={{ opacity: resting }}
        alt=""
        decoding="async"
      />
    </div>
  );
}

function HeroScene({ progress }: { progress: MotionValue<number> }) {
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();

  return (
    <div className="cinematic-scene" role="img" aria-label={t('landing.heroScene')}>
      <div className="cinematic-art" aria-hidden="true">
        <div className="cinematic-plane">
          <img
            className="cinematic-poster"
            src={`${SCENE_ASSETS}approved-final.webp`}
            width={1510}
            height={697}
            alt=""
            fetchPriority="high"
            decoding="async"
          />
          {!reducedMotion && <AnimatedScene progress={progress} />}
        </div>
      </div>
      <div className="cinematic-readability" aria-hidden="true" />
    </div>
  );
}

export function TempleHero({ bottomSlot }: { bottomSlot?: ReactNode }) {
  const { t } = useTranslation();
  const localised = useLocalisedField();
  const runway = useRef<HTMLDivElement>(null);
  const [hasWatched, markWatched] = useState(false);
  const { scrollYProgress } = useScroll({ target: runway, offset: ['start start', 'end start'] });
  const progress = useSceneProgress(scrollYProgress, hasWatched);
  useHeroScrollBoundary(runway, progress, hasWatched, markWatched);
  const openingCue = useTransform(progress, [0.06, 0.28], [1, 0]);
  const endingCue = useTransform(progress, [scenePhases.perch, 1], [0, 1]);

  return (
    <section className="cinematic-hero" aria-labelledby="temple-title">
      <div className="cinematic-track">
        <div ref={runway} className="cinematic-runway" aria-hidden="true" />
        <div className="cinematic-stage">
          <HeroScene progress={progress} />
          <div className="cinematic-inner">
            <div className="cinematic-copy">
              <TempleRule />
              <h1 id="temple-title">{t('landing.heroWelcome')}</h1>
              <p>{localised(TEMPLE, 'name')} &middot; {t('landing.city')}</p>
              <div className="cinematic-actions">
                <Link to="/contact" className="temple-button cinematic-action-primary">
                  {t('landing.plan')}
                  <ArrowRight aria-hidden="true" />
                </Link>
                <Link to="/seva" className="temple-button cinematic-action-secondary">
                  {t('landing.explorePoojas')}
                </Link>
              </div>
            </div>
            <div className="cinematic-scroll-cue" aria-hidden="true">
              <motion.span style={{ opacity: openingCue }}>
                <ArrowDown />
                {t('landing.heroScroll')}
              </motion.span>
              <motion.span style={{ opacity: endingCue }}>
                <ArrowDown />
                {t('landing.heroScrollContinue')}
              </motion.span>
            </div>
          </div>
        </div>
      </div>
      {bottomSlot && <div className="cinematic-status">{bottomSlot}</div>}
    </section>
  );
}
