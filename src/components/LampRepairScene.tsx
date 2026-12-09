import { useEffect, useRef } from 'react';
import { drawRepair, preloadElectrician, repairBeats, type RepairPhase } from './lampElectrician';

export default function LampRepairScene({ onPhase }: { onPhase: (phase: RepairPhase) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) { onPhase('idle'); return; }

    const ratio = Math.max(2, Math.min(window.devicePixelRatio || 1, 3));
    canvas.width = Math.round(370 * ratio);
    canvas.height = Math.round(232 * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 175 * ratio, 0);
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    let alive = true;
    let frame = 0;
    let beat = 0;
    let elapsed = 0;
    let previous = 0;
    let lastStill = -1;
    // A missing asset must never leave the theme control locked.
    const deadline = window.setTimeout(() => onPhase('idle'), 6000);
    preloadElectrician().then(sprite => {
      if (!alive) return;
      window.clearTimeout(deadline);
      function render(now: number) {
        if (!alive) return;
        const cue = repairBeats[beat];
        const reduced = preference.matches;
        const duration = reduced ? cue.stillMs : cue.ms;
        elapsed += previous ? Math.min(now - previous, 80) : 0;
        previous = now;
        if (!reduced || lastStill !== beat) {
          drawRepair(ctx!, sprite, cue.name, reduced ? .7 : Math.min(elapsed / duration, 1));
          lastStill = reduced ? beat : -1;
        }
        if (elapsed >= duration) {
          elapsed = 0;
          beat++;
          const next = repairBeats[beat];
          onPhase(next?.name ?? 'idle');
          if (!next) return;
        }
        frame = requestAnimationFrame(render);
      }
      frame = requestAnimationFrame(render);
    }).catch(() => { if (alive) onPhase('idle'); });
    return () => {
      alive = false;
      window.clearTimeout(deadline);
      cancelAnimationFrame(frame);
    };
  }, [onPhase]);
  return <canvas className="lamp-repair-scene" ref={canvasRef} aria-hidden="true" />;
}
