import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown } from 'lucide-react';
import SkillBubbles from './SkillBubbles';
import { useLanguage } from '../language';
import { revealOnEntry } from './revealOnEntry';
import '../styles/IcebergDive.css';

const scrollMedia = '(min-width: 1024px) and (min-height: 660px) and (pointer: fine) and (hover: hover)';
const motionMedia = '(prefers-reduced-motion: reduce)';
type DiveMode = 'scroll' | 'tap' | 'still';
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const progressBetween = (value: number, from: number, to: number) => clamp((value - from) / (to - from));
const easeInOut = (value: number) => value * value * (3 - 2 * value);

function getMode(): DiveMode {
  if (matchMedia(motionMedia).matches) return 'still';
  return matchMedia(scrollMedia).matches ? 'scroll' : 'tap';
}

function createPainter(stage: HTMLDivElement) {
  let lastProgress = -1;

  return (progress: number) => {
    if (progress === lastProgress) return;
    lastProgress = progress;

    const water = easeInOut(progressBetween(progress, 0.025, 0.48));
    const descent = easeInOut(progressBetween(progress, 0.11, 0.62));
    const iceZoom = easeInOut(progressBetween(progress, 0.18, 0.60));
    const reveal = easeInOut(progressBetween(progress, 0.39, 0.95));

    stage.style.setProperty('--dive-water', `${100 - water * 100}%`);
    stage.style.setProperty('--dive-rim', String(Math.sin(water * Math.PI)));
    stage.style.setProperty('--surface-scale', String(1 + descent * 0.28));
    stage.style.setProperty('--surface-drift', `${-descent * 10}%`);
    stage.style.setProperty('--surface-line', String(1 - easeInOut(progressBetween(progress, 0.08, 0.26))));
    stage.style.setProperty('--dive-ice', String(1 - easeInOut(progressBetween(progress, 0.38, 0.72))));
    stage.style.setProperty('--dive-zoom', String(1 + iceZoom * 1.6));
    stage.style.setProperty('--dive-ice-rise', `${iceZoom * 17}svh`);
    stage.style.setProperty('--dive-reveal', String(reveal));
    stage.dataset.depth = progress >= 0.88 ? 'skills' : progress >= 0.49 ? 'underwater' : 'surface';
  };
}

export default function IcebergDive({ intro, illustration }: { intro: ReactNode; illustration: ReactNode }) {
  const { t } = useLanguage();
  const [mode, setMode] = useState(getMode);
  const [play, setPlay] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusOnArrival = useRef(false);

  useEffect(() => {
    const desktop = matchMedia(scrollMedia);
    const motion = matchMedia(motionMedia);
    const update = () => setMode(getMode());
    desktop.addEventListener('change', update);
    motion.addEventListener('change', update);
    return () => {
      desktop.removeEventListener('change', update);
      motion.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const runway = runwayRef.current;
    if (!stage || !runway || mode !== 'scroll') return;
    const paint = createPainter(stage);
    let frame = 0;

    function update() {
      if (!runway || !stage) return;
      frame = 0;
      const available = runway.offsetHeight - stage.offsetHeight;
      const bounds = runway.getBoundingClientRect();
      const progress = available > 0 ? clamp(-bounds.top / available) : 0;
      paint(progress);
      stage.toggleAttribute('data-dive-chrome', progress >= 0.43 && bounds.bottom > 70);
      if (focusOnArrival.current && progress >= 0.96) {
        focusOnArrival.current = false;
        headingRef.current?.focus({ preventScroll: true });
      }
    }

    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const cancelFocus = () => { focusOnArrival.current = false; };
    const size = new ResizeObserver(schedule);
    size.observe(runway);
    size.observe(document.body);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('wheel', cancelFocus, { passive: true });
    window.addEventListener('keydown', cancelFocus);
    update();

    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      cancelFocus();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('wheel', cancelFocus);
      window.removeEventListener('keydown', cancelFocus);
      stage.removeAttribute('style');
      stage.removeAttribute('data-dive-chrome');
      delete stage.dataset.depth;
    };
  }, [mode]);

  useEffect(() => {
    const stage = stageRef.current;
    const scene = sceneRef.current;
    if (!stage || !scene || !play || mode === 'scroll') return;
    const paint = createPainter(stage);
    const animated = mode === 'tap';
    const updateChrome = () => {
      const bounds = scene.getBoundingClientRect();
      stage.toggleAttribute('data-dive-chrome', bounds.top < 65 && bounds.bottom > 65);
    };
    window.addEventListener('scroll', updateChrome, { passive: true });
    window.addEventListener('resize', updateChrome);
    let frame = 0;
    paint(animated ? 0.26 : 1);
    if (focusOnArrival.current) {
      focusOnArrival.current = false;
      scene.scrollIntoView({ block: 'start', behavior: 'instant' });
      headingRef.current?.focus({ preventScroll: true });
    }
    updateChrome();
    if (animated) {
      const startTime = performance.now();
      const advance = (now: number) => {
        const progress = clamp(0.26 + (now - startTime) / 2300);
        paint(progress);
        if (progress < 1) frame = requestAnimationFrame(advance);
      };
      frame = requestAnimationFrame(advance);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', updateChrome);
      window.removeEventListener('resize', updateChrome);
      stage.removeAttribute('style');
      stage.removeAttribute('data-dive-chrome');
      delete stage.dataset.depth;
    };
  }, [mode, play]);

  function start() {
    focusOnArrival.current = true;
    const runway = runwayRef.current;
    const stage = stageRef.current;
    if (mode === 'scroll' && runway && stage) {
      const top = window.scrollY + runway.getBoundingClientRect().top + runway.offsetHeight - stage.offsetHeight;
      window.scrollTo({ top: top - 1, behavior: 'smooth' });
    } else {
      setPlay(count => count + 1);
    }
  }

  const surface = <div className="iceberg-layout">
    <header className="iceberg-intro" ref={revealOnEntry}>
      {intro}
      <button className="iceberg-work-link iceberg-dive-start" type="button" onClick={start} aria-controls="iceberg-dive" aria-expanded={mode === 'scroll' ? undefined : play > 0}>
        {mode === 'still' ? t('See my skills', 'Voir mes compétences') : t('Dive into my skills', 'Découvrir mes compétences')} <ArrowDown size={17} aria-hidden="true" />
      </button>
    </header>
    {illustration}
  </div>;

  return (
    <div className="iceberg-runway" ref={runwayRef} data-dive-mode={mode}>
      <div className="iceberg-stage" ref={stageRef}>
        {surface}
        <section className="iceberg-dive" id="iceberg-dive" ref={sceneRef} hidden={mode !== 'scroll' && play === 0} aria-labelledby="iceberg-dive-heading">
          <div className="dive-ocean" aria-hidden="true">
            <div className="dive-ice" />
            <div className="dive-light" />
            <div className="dive-plankton" />
          </div>
          <div className="dive-waterline" aria-hidden="true" />
          <SkillBubbles headingRef={headingRef} />
        </section>
      </div>
    </div>
  );
}
