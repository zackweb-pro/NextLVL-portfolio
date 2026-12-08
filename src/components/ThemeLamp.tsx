import { useEffect, useRef, useState, type PointerEvent } from 'react';
import '../styles/ThemeLamp.css';

const WIDTH = 200;
const HEIGHT = 170;
const ANCHOR = { x: WIDTH / 2, y: 10 };
const LINKS = 9;
const REST_LENGTH = 66;
const MAX_EXTENSION = 39;
const SWITCH_DISTANCE = 28;
const STEP = 1000 / 60;

type Point = { x: number; y: number };
type Joint = Point & { previousX: number; previousY: number };
type Drag = { id: number; start: Point; grip: Point; moved: boolean; armed: boolean };
type Cord = { wake: () => void; paint: (dark?: boolean) => void };
type RepairPhase = 'idle' | 'broken' | 'arriving' | 'working' | 'checking' | 'staring' | 'leaving';

// Allow a beat after the fitting seats before the electrician turns to the visitor.
const repairCues = {
  broken:   { next: 'arriving', ms: 480, reduced: 150 },
  arriving: { next: 'working',  ms: 760, reduced: 160 },
  working:  { next: 'checking', ms: 1580, reduced: 480 },
  checking: { next: 'staring',  ms: 420, reduced: 180 },
  staring:  { next: 'leaving',  ms: 1720, reduced: 1100 },
  leaving:  { next: 'idle',     ms: 690, reduced: 160 },
} as const;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

function restingCord(): Joint[] {
  return Array.from({ length: LINKS + 1 }, (_, i) => {
    const y = ANCHOR.y + REST_LENGTH * i / LINKS;
    return { x: ANCHOR.x, y, previousX: ANCHOR.x, previousY: y };
  });
}

function stepCord(joints: Joint[], target: Point | null, length: number) {
  const freeEnd = target ? LINKS - 1 : LINKS;

  // Verlet integration stores momentum in the difference between consecutive positions.
  for (let i = 1; i <= freeEnd; i++) {
    const joint = joints[i];
    const vx = (joint.x - joint.previousX) * 0.976;
    const vy = (joint.y - joint.previousY) * 0.976;
    joint.previousX = joint.x;
    joint.previousY = joint.y;
    joint.x += vx;
    joint.y += vy + 0.34;
  }

  if (target) {
    const tip = joints[LINKS];
    tip.previousX = tip.x;
    tip.previousY = tip.y;
    tip.x = target.x;
    tip.y = target.y;
  }

  // Iteratively enforce link lengths, keeping the ceiling mount and held grip pinned.
  const linkLength = length / LINKS;
  for (let pass = 0; pass < 12; pass++) {
    for (let i = LINKS; i > 0; i--) {
      const a = joints[i - 1];
      const b = joints[i];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const distance = Math.hypot(dx, dy) || 1;
      const aWeight = i === 1 ? 0 : 1;
      const bWeight = i === LINKS && target ? 0 : 1;
      const correction = (distance - linkLength) / (distance * (aWeight + bWeight));
      a.x += dx * correction * aWeight;
      a.y += dy * correction * aWeight;
      b.x -= dx * correction * bWeight;
      b.y -= dy * correction * bWeight;
    }
  }
}

export default function ThemeLamp({ dark, onToggle }: { dark: boolean; onToggle: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handleRef = useRef<HTMLButtonElement>(null);
  const hintRef = useRef<HTMLSpanElement>(null);
  const fixtureRef = useRef<HTMLDivElement>(null);
  const cordRef = useRef<Cord | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const targetRef = useRef<Point | null>(null);
  const gripRef = useRef<Point>({ x: ANCHOR.x, y: ANCHOR.y + REST_LENGTH });
  const [phase, setPhase] = useState<RepairPhase>('idle');
  const artwork = useRef<Promise<void> | null>(null);
  const loose = phase === 'broken' || phase === 'arriving' || phase === 'working';
  const repairing = phase !== 'idle';

  function loadElectrician() {
    if (!artwork.current) {
      const sprite = new Image();
      sprite.src = '/assets/lamp-electrician.webp';
      artwork.current = sprite.decode().catch(error => {
        artwork.current = null;
        throw error;
      });
    }
    return artwork.current;
  }

  useEffect(() => {
    if (phase === 'idle') return;
    let active = true;
    const cue = repairCues[phase];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(async () => {
      if (phase === 'broken') {
        try {
          await loadElectrician();
        } catch {
          if (active) setPhase('idle');
          return;
        }
      }
      if (active) setPhase(cue.next);
    }, reduced ? cue.reduced : cue.ms);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [phase]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const handle = handleRef.current;
    const hint = hintRef.current;
    if (!canvas || !handle || !hint) return;
    const context = canvas.getContext('2d');
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    canvas.width = WIDTH * ratio;
    canvas.height = HEIGHT * ratio;
    context?.scale(ratio, ratio);

    let joints = restingCord();
    let length = REST_LENGTH;
    let frame = 0;
    let lastTime = 0;
    let accumulated = STEP;
    let settledFrames = 0;
    let darkCord = false;

    function paint(darkTheme?: boolean) {
      if (darkTheme !== undefined) darkCord = darkTheme;
      const tip = joints[LINKS];
      const neighbor = joints[LINKS - 1];
      const angle = Math.atan2(neighbor.x - tip.x, tip.y - neighbor.y);
      const offsetX = tip.x - ANCHOR.x;
      gripRef.current = { x: tip.x, y: tip.y };
      handle!.style.transform = `translate(${offsetX}px, ${tip.y}px) translate(-50%, -13px) rotate(${angle}rad)`;
      hint!.style.transform = `translate(${clamp(offsetX, -54, 70) + 25}px, ${clamp(tip.y + 2, 12, HEIGHT - 32)}px)`;
      if (!context) return;
      context.clearRect(0, 0, WIDTH, HEIGHT);
      const chain = new Path2D();
      chain.moveTo(ANCHOR.x, ANCHOR.y);
      for (let i = 1; i < LINKS; i++) {
        const joint = joints[i];
        const next = joints[i + 1];
        chain.quadraticCurveTo(joint.x, joint.y, (joint.x + next.x) / 2, (joint.y + next.y) / 2);
      }
      chain.lineTo(tip.x, tip.y);

      // Rounded dashes keep the beads evenly spaced as the chain bends.
      context.lineCap = 'round';
      context.setLineDash([0.15, 6.4]);
      context.lineWidth = 4.5;
      context.strokeStyle = darkCord ? '#bc8d54' : '#946238';
      context.stroke(chain);

      context.save();
      context.translate(-0.55, -0.65);
      context.lineWidth = 1.65;
      context.strokeStyle = darkCord ? '#f4d098' : '#edc28a';
      context.stroke(chain);
      context.restore();
    }

    function tick(time: number) {
      const target = targetRef.current;
      accumulated += lastTime ? Math.min(time - lastTime, 48) : 0;
      lastTime = time;

      while (accumulated >= STEP) {
        const payout = target ? Math.hypot(target.x - ANCHOR.x, target.y - ANCHOR.y) : REST_LENGTH;
        length = target ? Math.max(REST_LENGTH, payout) : length + (REST_LENGTH - length) * 0.13;
        stepCord(joints, target, length);
        accumulated -= STEP;
      }

      const still = !target && length - REST_LENGTH < 0.3 && joints.every(joint =>
        Math.abs(joint.x - ANCHOR.x) < 1.1 && Math.hypot(joint.x - joint.previousX, joint.y - joint.previousY) < 0.12
      );
      settledFrames = still ? settledFrames + 1 : 0;
      if (settledFrames >= 6 || (!target && reducedMotion.matches)) {
        joints = restingCord();
        length = REST_LENGTH;
        frame = 0;
        lastTime = 0;
        accumulated = STEP;
        paint();
        return;
      }

      paint();
      frame = requestAnimationFrame(tick);
    }

    cordRef.current = {
      paint,
      wake() {
        settledFrames = 0;
        if (!frame) frame = requestAnimationFrame(tick);
      },
    };
    paint();
    return () => {
      cancelAnimationFrame(frame);
      cordRef.current = null;
    };
  }, []);

  useEffect(() => { cordRef.current?.paint(dark); }, [dark]);

  function startPull(event: PointerEvent<HTMLButtonElement>) {
    if (repairing || !event.isPrimary || event.button !== 0 || dragRef.current) return;
    dragRef.current = {
      id: event.pointerId,
      start: { x: event.clientX, y: event.clientY },
      grip: gripRef.current,
      moved: false,
      armed: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function movePull(event: PointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.start.x;
    const dy = event.clientY - drag.start.y;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;

    drag.moved = true;
    const x = clamp(drag.grip.x + dx - ANCHOR.x, -54, 54);
    const y = Math.max(21, drag.grip.y + dy - ANCHOR.y);
    const scale = Math.min(1, (REST_LENGTH + MAX_EXTENSION) / Math.hypot(x, y));
    targetRef.current = { x: ANCHOR.x + x * scale, y: ANCHOR.y + y * scale };
    drag.armed = dy >= SWITCH_DISTANCE && targetRef.current.y >= ANCHOR.y + REST_LENGTH + 14;
    fixtureRef.current?.setAttribute('data-pull', drag.armed ? 'armed' : 'dragging');
    cordRef.current?.wake();
  }

  function endPull(event: PointerEvent<HTMLButtonElement>, cancelled: boolean) {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    if (!cancelled) movePull(event);
    dragRef.current = null;
    targetRef.current = null;
    fixtureRef.current?.removeAttribute('data-pull');
    if (drag.moved) cordRef.current?.wake();
    if (!cancelled && (!drag.moved || drag.armed)) onToggle();
  }

  return (
    <div className="theme-lamp" data-repair={phase} data-loose={loose || undefined}>
      <div className="theme-lamp-anchor" ref={fixtureRef}>
        {repairing && <span className="theme-lamp-wire" aria-hidden="true" />}
        <button
          type="button"
          className="theme-lamp-fixture"
          aria-label="Tap the brass lamp fitting"
          aria-disabled={repairing}
          onPointerEnter={() => { void loadElectrician().catch(() => {}); }}
          onFocus={() => { void loadElectrician().catch(() => {}); }}
          onClick={() => {
            if (!repairing && !dragRef.current) setPhase('broken');
          }}
        />
        <div className="theme-lamp-pendant">
          <span className="theme-lamp-cap" aria-hidden="true" />
        <canvas className="theme-lamp-cord" ref={canvasRef} aria-hidden="true" />
        <button
          className="theme-lamp-handle"
          type="button"
          aria-label="Dark mode"
          aria-description="Pull down and release to switch theme. You can also tap or press the button."
          aria-pressed={dark}
          aria-disabled={repairing}
          ref={handleRef}
          onPointerDown={startPull}
          onPointerMove={movePull}
          onPointerUp={event => endPull(event, false)}
          onPointerCancel={event => endPull(event, true)}
          onLostPointerCapture={event => endPull(event, true)}
          onClick={event => { if (!repairing && event.detail === 0) onToggle(); }}
        >
          <span className="theme-lamp-grip" aria-hidden="true" />
        </button>
        <span className="theme-lamp-hint" ref={hintRef} aria-hidden="true">
          <span>Pull to switch</span><span>Release to switch</span>
        </span>
        </div>
        {repairing && phase !== 'broken' && (
          <div className="lamp-electrician" aria-hidden="true">
            <span className="lamp-electrician-shelf" />
            <span className="lamp-electrician-figure" />
          </div>
        )}
        <span className="lamp-repair-status" role="status">
          {loose && 'The lamp fitting came loose. Zakaria, the orange tabby electrician, is on the job.'}
          {repairing && !loose && 'Lamp repaired. Zakaria gives you a long look.'}
        </span>
      </div>
    </div>
  );
}
