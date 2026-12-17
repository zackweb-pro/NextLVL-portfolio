import { letter } from './inkAlphabet';
import type { Language } from '../language';

export const notes = {
  en: {
    title: 'Why hire me?',
    reasons: [
      ['You need an engineer.'],
      ['I need money.'],
      ['I fix problems.', 'Occasionally ones I created.'],
      ['My overthinking is', 'finally a business asset.'],
    ],
    closing: ['Sounds like a mutually', 'beneficial arrangement.'],
  },
  fr: {
    title: 'Pourquoi moi ?',
    reasons: [
      ['Il vous faut un ingénieur.'],
      ['J’ai besoin d’argent.'],
      ['Je règle les problèmes.', 'Parfois même ceux que', 'j’ai créés.'],
      ['À force de trop réfléchir,', 'j’ai fini par en faire une', 'compétence facturable.'],
    ],
    closing: ['On dirait que ça nous', 'arrange tous les deux.'],
  },
};

type Point = { x: number; y: number };
type Mark = Point & { time: number; width: number; ink: string };
const black = '#291e18';
const cinnabar = '#9b3922';
const paths = new Map<string, Point[][]>();

// Flatten each stroke once. Keeping pen lifts separate prevents lines between
// letters, accent marks, and the individual strokes of the landscape.
function sample(data: string) {
  const cached = paths.get(data);
  if (cached) return cached;
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const strokes = data.split('M').slice(1).map(commands => {
    path.setAttribute('d', 'M' + commands);
    const length = path.getTotalLength();
    const count = Math.ceil(length * 1.3);
    return Array.from({ length: count + 1 }, (_, i) => {
      const { x, y } = path.getPointAtLength(length * i / count);
      return { x, y };
    });
  });
  paths.set(data, strokes);
  return strokes;
}

export function composeLetter(language: Language) {
  const copy = notes[language];
  const marks: Mark[] = [];
  let time = 0;
  let index = 0;

  function stroke(data: string, left: number, baseline: number, scale: number, weight: number, ink: string, slant = 0, height = 1) {
    for (const points of sample(data)) {
      const prev = marks.at(-1);
      const gap = prev ? Math.hypot(left + points[0].x * scale - prev.x, baseline + points[0].y * scale - prev.y) : 0;
      time += Math.min(74, gap * .25);
      points.forEach((point, i) => {
        const x = left + (point.x - point.y * slant) * scale;
        const y = baseline + point.y * scale * height;
        let width = 0;
        if (i) {
          const last = marks[marks.length - 1];
          const length = Math.hypot(x - last.x, y - last.y);
          const down = (y - last.y) / (length || 1);
          const pressure = .82 + .29 * down + .09 * Math.sin(i * .49 + index);
          const taper = points.length < 5 ? 1.35 : .5 + .5 * Math.min(1, i / 4, (points.length - i) / 4);
          width = weight * pressure * taper;
          time += length * (.64 + .12 * down);
        }
        marks.push({ x, y, width, ink, time });
      });
    }
  }

  function line(text: string, y: number, size: number, start = 0, ink = black, slant = .15, weight = 1.42, height = .81) {
    const glyphs = Array.from(text, letter);
    const width = glyphs.reduce((sum, glyph) => sum + glyph.advance + .5, 0);
    const scale = Math.min(size, (start ? 436 - start : 408) / width);
    let x = start || (460 - width * scale) / 2;
    time += 94;
    for (const glyph of glyphs) {
      const wobble = Math.sin(++index * 1.7) * .48 + Math.sin(index * .53) * .7;
      stroke(glyph.path, x, y + wobble, scale, scale * weight, ink, slant, height);
      x += (glyph.advance + .5) * scale;
    }
  }

  line(copy.title, 70, 2.25, 0, '#512515', .22, 1.8, .91);
  stroke('M164 91 Q225 85 326 89', 0, 0, 1, 2.65, cinnabar);
  const french = language === 'fr';
  let y = 120;
  for (const reason of copy.reasons) {
    stroke('M22 0 Q28 4 29 9 Q34 -3 46 -10', 0, y - 6, 1, 3.2, cinnabar);
    for (const row of reason) {
      line(row, y, french ? 1.49 : 1.58, 53);
      y += french ? 26.6 : 34;
    }
    y += french ? 5 : 8;
  }
  copy.closing.forEach((text, i) => line(text, 365 + i * 30, 1.55, 0, '#713419', .24, 1.42, .85));
  time += 140;
  const landscape = time;
  stroke('M9 467 Q60 455 91 429 L97 431 L102 429 Q128 451 190 465', 0, 0, 1, 3.7, '#473e33');
  stroke('M56 460 L91 431 L80 449 L93 438 L88 454 M102 434 L122 456 L112 443 L140 458 M48 467 Q111 461 145 467 M74 475 Q111 473 175 478', 0, 0, 1, 2.8, '#594232a0');
  line('Zakaria Oumghar', 461, 1.68, 210, black, .34, 1.77, 1.12);
  stroke('M219 481 Q302 463 437 476 Q365 474 308 485', 0, 0, 1, 2.6, black);
  return { marks, landscape: landscape / time, duration: time };
}

// Incremental drawing means a long letter never needs repainting on each frame.
export function createPen(canvas: HTMLCanvasElement, language: Language) {
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(canvas.width / 460, 0, 0, canvas.height / 510, 0, 0);
  ctx.lineCap = 'round';
  const { marks, duration, landscape } = composeLetter(language);
  let cursor = 1;
  return function draw(fraction: number) {
    const now = fraction * duration;
    if (marks[cursor - 1].time > now) {
      ctx.clearRect(0, 0, 460, 510);
      cursor = 1;
    }
    while (cursor < marks.length && marks[cursor].time <= now) {
      const a = marks[cursor - 1], b = marks[cursor++];
      if (!b.width) continue;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = b.ink;
      ctx.lineWidth = b.width;
      ctx.stroke();
    }
    const a = marks[cursor - 1], b = marks[cursor] || a;
    const lift = !b.width && b.time - a.time > 35;
    const t = Math.max(0, Math.min(1, (now - a.time) / (b.time - a.time || 1)));
    const mix = lift ? t * t * (3 - 2 * t) : t;
    const arc = lift ? Math.sin(Math.PI * mix) : 0;
    return {
      x: a.x + (b.x - a.x) * mix,
      y: a.y + (b.y - a.y) * mix - 32 * arc,
      wet: b.width, landscape,
    };
  };
}
