import { useLanguage } from '../language';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { createLampMotion } from './lampMotion';
import { createLampAudio } from './lampAudio';
import LampRepairScene from './LampRepairScene';
import { preloadElectrician, type RepairPhase } from './lampElectrician';
import '../styles/ThemeLamp.css';

const SWITCH_DISTANCE = 28;
const MAX_EXTENSION = 46;

type Drag = {
  id: number;
  x: number;
  y: number;
  radius: number;
  scale: number;
  startAngle: number;
  startExtension: number;
  lastX: number;
  lastY: number;
  lastTime: number;
  moved: boolean;
  armed: boolean;
};

export default function ThemeLamp({ dark, onToggle }: { dark: boolean; onToggle: () => void }) {
  const { t } = useLanguage();
  const fixtureRef = useRef<HTMLDivElement>(null);
  const pullRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const fringeRef = useRef<HTMLCanvasElement>(null);
  const motion = useRef<ReturnType<typeof createLampMotion> | null>(null);
  const audio = useRef<ReturnType<typeof createLampAudio> | null>(null);
  const [phase, setPhase] = useState<RepairPhase>('idle');
  const repairing = phase !== 'idle';
  const loose = ['broken', 'walking-in', 'setting-down', 'climbing', 'working'].includes(phase);

  useEffect(() => {
    if (!pullRef.current || !fringeRef.current) return;
    motion.current = createLampMotion(pullRef.current, fringeRef.current, strength => {
      audio.current?.returnStop(strength);
    });
    return () => {
      motion.current?.dispose();
      motion.current = null;
      audio.current?.dispose();
      audio.current = null;
    };
  }, []);

  useEffect(() => {
    if (phase === 'broken') motion.current?.nudge(-2);
    if (phase === 'checking') motion.current?.nudge(2);
  }, [phase]);

  function wakeSound() {
    // A browser may restrict audio even when the switch itself is available.
    try {
      audio.current ??= createLampAudio();
      audio.current.wake();
    } catch { /* Keep the lamp usable without Web Audio. */ }
  }

  function startPull(event: PointerEvent<HTMLButtonElement>) {
    const fixture = fixtureRef.current;
    if (!fixture || loose || !event.isPrimary || event.button !== 0 || dragRef.current) return;
    wakeSound();
    const scale = parseFloat(getComputedStyle(fixture).getPropertyValue('--lamp-scale'));
    const { left, top } = fixture.getBoundingClientRect();
    const radius = Math.max(15, Math.hypot((event.clientX - left) / scale, (event.clientY - top) / scale - 95));
    const pose = motion.current?.hold(radius);
    dragRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      lastTime: event.timeStamp,
      startAngle: pose?.angle ?? 0,
      startExtension: pose?.extension ?? 0,
      radius,
      scale,
      moved: false,
      armed: false,
    };
    fixture.dataset.pull = 'held';
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function movePull(event: PointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    const dx = (event.clientX - drag.x) / drag.scale;
    const dy = (event.clientY - drag.y) / drag.scale;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    const travel = Math.hypot(event.clientX - drag.lastX, event.clientY - drag.lastY);
    if (!travel) return;
    audio.current?.rub(travel * 1000 / (drag.scale * Math.max(8, event.timeStamp - drag.lastTime)));
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    drag.lastTime = event.timeStamp;
    drag.moved = true;

    // Take up the cord linearly to the detent, then ease into a firm stop.
    const x = drag.radius * Math.sin(drag.startAngle) + dx;
    const y = Math.max(8, drag.radius * Math.cos(drag.startAngle) + dy);
    const angle = Math.max(-.9, Math.min(.9, Math.atan2(x, y)));
    const distance = Math.max(0, drag.startExtension + Math.hypot(x, y) - drag.radius);
    const slack = MAX_EXTENSION - SWITCH_DISTANCE;
    const extension = distance <= SWITCH_DISTANCE ? distance
      : SWITCH_DISTANCE + slack * Math.tanh((distance - SWITCH_DISTANCE) / slack);
    motion.current?.move(angle, extension);

    // A little hysteresis prevents jitter at the click point from rattling the switch.
    const armed = dy >= SWITCH_DISTANCE - (drag.armed ? 5 : 0);
    if (armed && !drag.armed) {
      audio.current?.latch();
      motion.current?.nudge(.55);
    }
    drag.armed = armed;
    fixtureRef.current?.setAttribute('data-pull', armed ? 'armed' : 'dragging');
  }

  function endPull(event: PointerEvent<HTMLButtonElement>, cancelled: boolean) {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    if (!cancelled) movePull(event);
    dragRef.current = null;
    fixtureRef.current?.removeAttribute('data-pull');
    const tap = !drag.moved && !cancelled;
    motion.current?.release(tap, cancelled);
    if (!cancelled && (tap || drag.armed)) toggleLight();
  }

  function toggleLight() {
    audio.current?.switchLamp(dark);
    onToggle();
  }

  return (
    <div className="theme-lamp" data-repair={phase} data-loose={loose || undefined}>
      <div className="theme-lamp-anchor" ref={fixtureRef}>
        {repairing && <span className="theme-lamp-wire" aria-hidden="true" />}
        <button
          type="button"
          className="theme-lamp-fixture"
          aria-label={t('Tap the brass lamp fitting')}
          aria-disabled={repairing}
          onPointerEnter={() => { void preloadElectrician().catch(() => {}); }}
          onFocus={() => { void preloadElectrician().catch(() => {}); }}
          onClick={() => {
            if (!repairing && !dragRef.current) setPhase('broken');
          }}
        />
        <div className="theme-lamp-pendant">
          <span className="theme-lamp-cap" aria-hidden="true" />
          <div className="theme-lamp-pull" ref={pullRef}>
            <button
              className="theme-lamp-handle"
              type="button"
              aria-label={t('Dark mode')}
              aria-description={t('Pull down and release to switch theme. You can also tap or press the button.')}
              aria-pressed={dark}
              aria-disabled={loose}
              onPointerDown={startPull}
              onPointerMove={movePull}
              onPointerUp={event => endPull(event, false)}
              onPointerCancel={event => endPull(event, true)}
              onLostPointerCapture={event => endPull(event, true)}
              onClick={event => {
                if (loose || event.detail !== 0 || dragRef.current) return;
                wakeSound();
                motion.current?.release(true);
                toggleLight();
              }}
            >
              <span className="theme-lamp-grip" aria-hidden="true">
                <canvas ref={fringeRef} className="theme-lamp-fringe" width="228" height="132" />
              </span>
            </button>
          </div>
          <span className="theme-lamp-hint" aria-hidden="true">
            <span>{t('Pull to switch')}</span><span>{t('Release to switch')}</span>
          </span>
        </div>
        {repairing && <LampRepairScene onPhase={setPhase} />}
        <span className="lamp-repair-status" role="status">
          {loose && t('The lamp fitting came loose. Zakaria, the orange tabby electrician, is on the job.')}
          {repairing && !loose && t('Lamp repaired. Zakaria gives you a long look.')}
        </span>
      </div>
    </div>
  );
}
