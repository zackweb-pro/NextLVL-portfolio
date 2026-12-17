import type { Language } from '../language';
import { createPen } from './inkLetter';

const unit = (n: number) => Math.min(1, Math.max(0, n));
const ease = (n: number) => unit(n) ** 2 * (3 - 2 * unit(n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const bow = (n: number) => Math.sin(n * Math.PI);

const settle = 620;
const writing = 10800;
const duration = settle + writing + 1750;

export function runInk(stage: HTMLElement, language: Language, progress: number, finish: () => void) {
  const canvas = stage.querySelector('canvas')!;
  const page = stage.querySelector<HTMLElement>('.contact-sheet')!;
  const quill = stage.querySelector<SVGGElement>('[data-quill]')!;
  const plume = stage.querySelector<SVGGElement>('[data-plume]')!;
  const draw = createPen(canvas, language);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 1023px)');
  let elapsed = progress * duration;
  let frame = 0;
  let last = 0;
  let visible = false;
  let paused = false;
  let wristX = 0, wristY = 0;
  let bend = 0;

  function render(dt: number) {
    const enter = ease(elapsed / settle);
    const fraction = unit((elapsed - settle) / writing);
    const point = draw(fraction);
    const after = elapsed - settle - writing;
    const lift = ease(after / 560);
    const fly = ease((after - 310) / 1180);
    const land = ease((after - 1470) / 280);
    const float = bow(fly);
    const bounce = bow(land);
    page.style.setProperty('--writing', String(1 - fly));
    page.style.setProperty('--bank', String(7 * float - 1.4 * bounce - 4 * (1 - enter)) + 'deg');
    page.style.setProperty('--lift', String(-8 * float + bounce + 5 * (1 - enter)) + '%');
    page.style.setProperty('--air', String(float));
    page.style.setProperty('--bloom', String(ease((fraction - point.landscape) * 17)));
    page.style.setProperty('--knot', String(land));

    // Anchor the nib to the ink and let the feather trail each change in direction.
    const follow = dt ? 1 - Math.exp(-dt / 60) : 1;
    wristX += (point.x - wristX) * follow;
    wristY += (point.y - wristY) * follow;
    const departure = ease(after / 1310);
    const lagX = Math.tanh((wristX - point.x) / 32) * 32;
    const lagY = Math.tanh((wristY - point.y) / 24) * 24;
    bend += (lagX * .19 + point.wet * .45 - bend) * (1 - Math.exp(-dt / 83));
    const flex = (1 - lift) * enter * bend + 8 * bow(departure * 2) * bow(departure);
    // In the stacked layout the open space is above the right corner.
    const compact = narrow.matches;
    const x = mix(point.x + 88 * (1 - enter), compact ? 350 : -419, departure) + (compact ? 68 : 0) * bow(departure);
    const y = mix(point.y - 52 * (1 - enter), compact ? -20 : 631, departure) - 98 * bow(departure);
    const tilt = (50 - wristX * .043 + 9 * (1 - enter)) * Math.PI / 180;
    const reach = 204 + unit(wristY / 360) * 127;
    const topX = Math.sin(tilt) * reach + lagX;
    const topY = Math.cos(tilt) * reach - lagY;
    const angle = mix(Math.atan2(topX, topY) * 180 / Math.PI, compact ? 26 : 78, departure);
    const length = mix((Math.hypot(topX, topY) - 54) / 307, compact ? .63 : 1, departure);
    const roll = mix(.74 + .08 * Math.sin(elapsed / 440), 1, departure);
    quill.setAttribute('transform', `translate(${x} ${y}) rotate(${angle})`);
    plume.setAttribute('transform', `translate(0 -54) rotate(${flex}) scale(${roll} ${length}) translate(0 54)`);
    page.style.setProperty('--quill-height', String(bow(departure) + 1 - enter));
  }

  function tick(now: number) {
    const dt = last ? Math.min(64, now - last) : 0;
    last = now;
    elapsed = Math.min(duration, elapsed + dt);
    render(dt);
    if (elapsed === duration) finish();
    else frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    const completed = elapsed === duration;
    if (motion.matches || elapsed >= duration) {
      elapsed = duration;
      render(0);
      if (!completed) finish();
    } else if (visible && !paused && !document.hidden) frame = requestAnimationFrame(tick);
  }
  const reposition = () => render(0);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .26;
    sync();
  }, { threshold: .26 });
  observer.observe(stage);
  motion.addEventListener('change', sync);
  narrow.addEventListener('change', reposition);
  document.addEventListener('visibilitychange', sync);
  render(0);
  return {
    replay() { elapsed = bend = 0; render(0); sync(); },
    pause(value: boolean) { paused = value; sync(); },
    dispose() {
      observer.disconnect();
      motion.removeEventListener('change', sync);
      narrow.removeEventListener('change', reposition);
      document.removeEventListener('visibilitychange', sync);
      cancelAnimationFrame(frame);
      return elapsed / duration;
    },
  };
}
