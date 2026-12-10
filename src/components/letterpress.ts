import type { Language } from '../language';

type Point = { x: number; y: number };
type Impression = { x: number; y: number; width: number; height: number };
const pressStart = 165;
const travelEnd = 310;
const inkDuration = 350;
const underlineEnd = travelEnd + inkDuration;
const animationEnd = 940;
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (n: number) => { const t = clamp(n); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function readingArea(trigger: HTMLElement) {
  const dialog = trigger.closest('dialog');
  const scroller = dialog?.querySelector<HTMLElement>('.case-study-scroll') ?? dialog;
  const topbar = dialog?.querySelector('.case-topbar')?.getBoundingClientRect().bottom;
  return { dialog, scroller, top: topbar ?? Math.max(48, dialog?.getBoundingClientRect().top ?? 0) };
}

function visibleHeading(root: ParentNode, top: number) {
  const selector = '.reference-copy h1, .sec-title, #iceberg-heading, .case-study h1, .case-section-heading h2, #credential-viewer-title';
  for (const heading of root.querySelectorAll<HTMLElement>(selector)) {
    const { bottom, top: y, width } = heading.getBoundingClientRect();
    if (width && y >= top - 10 && bottom <= innerHeight - 24) return heading;
  }
  return null;
}

function anchorUpdate(trigger: HTMLElement, update: () => void) {
  const { dialog, scroller, top } = readingArea(trigger);
  const area = dialog?.getBoundingClientRect();
  const x = area ? area.left + area.width * .45 : innerWidth * .27;
  const sample = document.elementFromPoint(x, Math.min(top + 102, innerHeight * .55));
  const anchor = visibleHeading(dialog ?? document, top)
    ?? sample?.closest('p, li, h3, figure, .case-section, section');
  const before = anchor?.getBoundingClientRect().top;
  update();
  if (anchor?.isConnected && before !== undefined) {
    const shift = anchor.getBoundingClientRect().top - before;
    if (Math.abs(shift) > 1) (scroller ?? window).scrollBy({ top: shift, behavior: 'instant' });
  }
}

function textBounds(heading: HTMLElement) {
  const range = document.createRange();
  range.selectNodeContents(heading);
  return range.getBoundingClientRect();
}

function acuteAccent(heading: HTMLElement, top: number): Point | null {
  const nodes = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = nodes.nextNode(); node; node = nodes.nextNode()) {
    const index = (node.textContent ?? '').search(/[éÉ]/);
    if (index < 0) continue;
    range.setStart(node, index);
    range.setEnd(node, index + 1);
    const bounds = range.getBoundingClientRect();
    if (bounds.width && bounds.top >= top - 4 && bounds.top < innerHeight - 24) {
      return { x: bounds.left + bounds.width * .58, y: bounds.top + bounds.height * .15 };
    }
  }
  return null;
}

function underlineAt(heading: HTMLElement | null, trigger: HTMLElement) {
  const box = heading ? textBounds(heading) : trigger.getBoundingClientRect();
  return {
    start: { x: Math.max(8, box.left), y: Math.min(innerHeight - 10, box.bottom + 4) },
    width: Math.min(box.width * .8, 176, innerWidth - box.left - 12),
  };
}

function impressionAt(heading: HTMLElement): Impression {
  const text = textBounds(heading);
  const x = Math.max(10, text.left - 8);
  const y = Math.max(8, text.top - 5);
  return {
    x, y,
    width: Math.max(22, Math.min(innerWidth - 8, text.right + 9) - x),
    height: Math.max(18, Math.min(innerHeight - 8, text.bottom + 5) - y),
  };
}

function trail(ctx: CanvasRenderingContext2D, from: Point, to: Point, t: number) {
  const draw = ease(t);
  const start = Math.max(0, draw - .46);
  const controlX = Math.abs(from.x - to.x) > 80 ? (from.x + to.x) * .5 : from.x + 22;
  const point = (u: number) => {
    const v = 1 - u;
    return {
      x: v ** 3 * from.x + 3 * v * u * controlX + u ** 3 * to.x,
      y: v ** 3 * from.y + 3 * v ** 2 * u * mix(from.y, to.y, .27)
        + 3 * v * u ** 2 * (to.y + 15) + u ** 3 * to.y,
    };
  };
  ctx.beginPath();
  for (let index = 0; index <= 24; index++) {
    const p = point(mix(start, draw, index / 24));
    if (index) ctx.lineTo(p.x, p.y);
    else ctx.moveTo(p.x, p.y);
  }
  ctx.save();
  ctx.globalAlpha *= .23;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();
  ctx.lineWidth = 1.65;
  ctx.stroke();
  const p = point(draw);
  ctx.beginPath();
  ctx.moveTo(p.x - 3.8, p.y);
  ctx.lineTo(p.x, p.y - 2.5);
  ctx.lineTo(p.x + 3.8, p.y);
  ctx.lineTo(p.x, p.y + 2.5);
  ctx.closePath();
  ctx.fill();
}

function guides(ctx: CanvasRenderingContext2D, plate: Impression, t: number, opacity: number) {
  const offset = 10 * (1 - ease(t * 3));
  ctx.save();
  ctx.globalAlpha = opacity * .72;
  ctx.lineWidth = 1;
  const { x, y, width, height } = plate;
  for (const [side, edge] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const px = x + (side > 0 ? width : 0) + side * offset;
    const py = y + (edge > 0 ? height : 0) + edge * offset;
    ctx.beginPath();
    ctx.moveTo(px - side * 8, py);
    ctx.lineTo(px, py);
    ctx.lineTo(px, py - edge * 8);
    ctx.stroke();
  }
  ctx.restore();
}

function burnish(ctx: CanvasRenderingContext2D, plate: Impression, progress: number, color: string) {
  const edge = plate.x + plate.width * progress;
  const height = plate.height + 8;
  const y = plate.y - 4;
  ctx.save();
  ctx.globalAlpha = Math.sin(Math.PI * progress) * .78;
  const glaze = ctx.createLinearGradient(edge - 25, 0, edge + 6, 0);
  glaze.addColorStop(0, `${color}00`);
  glaze.addColorStop(.77, `${color}42`);
  glaze.addColorStop(1, `${color}00`);
  ctx.fillStyle = glaze;
  ctx.fillRect(edge - 25, y, 31, height);
  ctx.fillStyle = color;
  ctx.fillRect(edge, y + 5, 1.2, height - 10);
  ctx.fillRect(edge - 2, y, 5, 1);
  ctx.fillRect(edge - 2, y + height, 5, 1);
  ctx.restore();
}

export function playLetterpress(trigger: HTMLElement, next: Language, update: () => void, finish: () => void) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) {
    anchorUpdate(trigger, update);
    finish();
    return;
  }
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) {
    anchorUpdate(trigger, update);
    finish();
    return;
  }
  const ctx: CanvasRenderingContext2D = context;
  const width = innerWidth;
  const height = innerHeight;
  const resolution = Math.min(devicePixelRatio || 1, 1.5);
  canvas.width = Math.ceil(width * resolution);
  canvas.height = Math.ceil(height * resolution);
  canvas.className = 'letterpress-thread';
  canvas.setAttribute('aria-hidden', 'true');
  const { dialog, top } = readingArea(trigger);
  (dialog ?? document.body).append(canvas);
  const viewport = canvas.getBoundingClientRect();
  ctx.setTransform(resolution, 0, 0, resolution, -viewport.left * resolution, -viewport.top * resolution);
  const color = document.documentElement.dataset.theme === 'dark' ? '#e6b978' : '#9a6529';
  const source = trigger.getBoundingClientRect();
  const origin = { x: source.left + source.width / 2, y: source.bottom - 5 };
  const heading = visibleHeading(dialog ?? document, top);
  let line = underlineAt(heading, trigger);
  let plate = heading ? impressionAt(heading) : null;
  let accent: Point | null = null;
  let pressure: Animation | undefined;
  let ink: Animation | undefined;
  let frame = 0;
  let started: number | undefined;
  let committed = false;

  function commit() {
    if (committed) return;
    committed = true;
    pressure?.cancel();
    anchorUpdate(trigger, update);
    if (!heading?.isConnected) return;
    line = underlineAt(heading, trigger);
    plate = impressionAt(heading);
    accent = next === 'fr' ? acuteAccent(heading, top) : null;
    const block = heading.getBoundingClientRect();
    const text = textBounds(heading);
    const closed = Math.max(0, block.right - text.left);
    const open = block.right - text.right - 9;
    ink = heading.animate([
      { opacity: .72, translate: '0 2px', clipPath: `inset(-12px ${closed}px -12px -12px)` },
      { opacity: 1, translate: '0 0', clipPath: `inset(-12px ${open}px -12px -12px)` },
    ], { duration: inkDuration, easing: 'cubic-bezier(.18,.72,.36,1)' });
  }

  function stop() {
    cancelAnimationFrame(frame);
    pressure?.cancel();
    ink?.cancel();
    canvas.remove();
  }

  function paint(now: number) {
    started ??= now;
    const ms = now - started;
    if (ms >= animationEnd || innerWidth !== width || innerHeight !== height) {
      commit();
      stop();
      finish();
      return;
    }
    if (ms >= pressStart && ms < travelEnd && heading && !pressure) {
      pressure = heading.animate([
        { opacity: 1, scale: '1 1', translate: '0 0' },
        { opacity: .18, scale: '1 .965', translate: '0 3px' },
      ], { duration: travelEnd - ms, fill: 'forwards', easing: 'ease-in' });
    }
    if (ms >= travelEnd) commit();
    ctx.clearRect(viewport.left, viewport.top, width, height);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineCap = 'round';
    if (ms < travelEnd) {
      ctx.globalAlpha = Math.min(ms / 40, 1);
      trail(ctx, origin, line.start, ms / travelEnd);
      if (plate && ms >= pressStart) guides(ctx, plate, (ms - pressStart) / (travelEnd - pressStart), .75);
    } else {
      const phase = clamp((ms - travelEnd) / inkDuration);
      const progress = 1 - (1 - phase) ** 2.6;
      const fade = 1 - ease((ms - underlineEnd) / (animationEnd - underlineEnd));
      const end = { x: line.start.x + Math.max(12, line.width) * progress, y: line.start.y };
      ctx.globalAlpha = fade;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(line.start.x, line.start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
      if (plate) {
        guides(ctx, plate, 1, fade);
        if (phase < 1) burnish(ctx, plate, progress, color);
      }
      if (accent && ms > underlineEnd) {
        const mark = { x: accent.x - 2.5, y: accent.y + 2.5 };
        const curl = clamp((ms - underlineEnd) / 120);
        if (curl < 1) trail(ctx, end, mark, curl);
        else {
          const sweep = ease((ms - underlineEnd - 120) / 65);
          ctx.globalAlpha = Math.min(1, fade * 2.3);
          ctx.beginPath();
          ctx.moveTo(mark.x, mark.y);
          ctx.lineTo(mark.x + 6 * sweep, mark.y - 6 * sweep);
          ctx.stroke();
        }
      }
    }
    frame = requestAnimationFrame(paint);
  }
  frame = requestAnimationFrame(paint);
  return stop;
}
