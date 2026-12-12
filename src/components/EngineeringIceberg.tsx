import { revealOnEntry } from './revealOnEntry';
import { useLanguage } from '../language';
import { useEffect, useRef, type PointerEvent } from 'react';
import { ArrowUpRight, Braces, CodeXml, Database, Network, PanelTop, Server } from 'lucide-react';
import '../styles/EngineeringIceberg.css';

const layers = [
  { label: 'Application engineering', keywords: 'Business logic · API design', Icon: CodeXml },
  { label: 'System architecture', keywords: 'Services · Communication · Resilience', Icon: Network },
  { label: 'Data engineering', keywords: 'Persistence · Integrity · Transactions', Icon: Database },
  { label: 'Infrastructure', keywords: 'Runtime · Deployment · Networking', Icon: Server },
  { label: 'Foundations', keywords: 'Algorithms · Data\u00a0structures · Complexity', Icon: Braces },
] as const;

type Drag = { id: number; x: number; angle: number };
const MAX_ANGLE = 14;

function Waterline() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(([{ contentRect: { width, height } }]) => {
      const ctx = canvas.getContext('2d');
      if (!ctx || !width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.scale(dpr, dpr);
      const stroke = ctx.createLinearGradient(0, 0, width, 0);
      stroke.addColorStop(0, 'transparent');
      stroke.addColorStop(0.21, '#83c6ce');
      stroke.addColorStop(0.48, '#e3fff4');
      stroke.addColorStop(0.74, '#b3f6ec');
      stroke.addColorStop(1, 'transparent');
      ctx.strokeStyle = stroke;
      ctx.shadowColor = '#72dedb';
      ctx.shadowBlur = 5;
      // Three overlapping crests make a shallow lens at the air–water boundary.
      for (let wave = 0; wave < 3; wave++) {
        ctx.beginPath();
        ctx.globalAlpha = wave === 0 ? 0.95 : 0.42;
        ctx.lineWidth = wave === 0 ? 1.5 : 0.9;
        for (let x = 0; x <= width; x += 2) {
          const t = x / width;
          const swell = Math.sin(t * 21 + wave * 2) + 0.45 * Math.sin(t * 34 - wave);
          const y = height * 0.5 + Math.sin(t * Math.PI) * swell * height * 0.15;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  return <canvas className="iceberg-waterline" ref={canvasRef} aria-hidden="true" />;
}

export default function EngineeringIceberg() {
  const { t } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const modelRef = useRef<HTMLDivElement>(null);
  const angle = useRef(0);
  const drag = useRef<Drag | null>(null);

  useEffect(() => {
    if (window.location.hash === '#engineering') {
      sectionRef.current?.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
  }, []);

  function turn(next: number) {
    angle.current = Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, next));
    const model = modelRef.current;
    if (!model) return;
    model.style.setProperty('--iceberg-yaw', `${angle.current}deg`);
    model.style.setProperty('--iceberg-light-x', `${50 + angle.current * 2.8}%`);
    model.style.setProperty('--iceberg-sheen', String(Math.abs(angle.current) / MAX_ANGLE * 0.27));
    model.toggleAttribute('data-turned', angle.current !== 0);
  }

  function beginTurn(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    drag.current = { id: event.pointerId, x: event.clientX, angle: angle.current };
    event.currentTarget.setPointerCapture(event.pointerId);
    modelRef.current?.setAttribute('data-dragging', 'true');
  }

  function moveTurn(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (start?.id === event.pointerId) turn(start.angle + (event.clientX - start.x) * 0.22);
  }

  function finishTurn(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    modelRef.current?.removeAttribute('data-dragging');
  }

  return (
    <section id="engineering" className="iceberg-section" ref={sectionRef} aria-labelledby="iceberg-heading">
      <div className="iceberg-layout">
        <header className="iceberg-intro" ref={revealOnEntry}>
          <svg className="iceberg-type-defs" width="0" height="0" aria-hidden="true" focusable="false">
            <defs>
              <filter id="iceberg-type-outline" colorInterpolationFilters="sRGB">
                <feMorphology in="SourceGraphic" operator="dilate" radius="1" result="expanded" />
                <feComposite in="expanded" in2="SourceAlpha" operator="out" />
              </filter>
            </defs>
          </svg>
          <span className="iceberg-kicker">{t("Engineering depth")}</span>
          <h2 id="iceberg-heading">{t("Below the")} <em>{t("waterline.")}</em></h2>
          <p>{t("I design the systems behind each interaction, from how requests move between services to how data stays consistent.")}</p>
          <a className="iceberg-work-link" href="#projects">{t("Explore the build")} <ArrowUpRight size={17} aria-hidden="true" /></a>
        </header>
        <div
          className="iceberg-water"
          role="group"
          aria-label={t("Rotate the iceberg by dragging horizontally or using the left and right arrow keys.")}
          tabIndex={0}
          onPointerDown={beginTurn}
          onPointerMove={moveTurn}
          onPointerUp={finishTurn}
          onPointerCancel={finishTurn}
          onLostPointerCapture={finishTurn}
          onKeyDown={event => {
            if (event.target !== event.currentTarget || !['ArrowLeft', 'ArrowRight', 'Home'].includes(event.key)) return;
            event.preventDefault();
            turn(event.key === 'Home' ? 0 : angle.current + (event.key === 'ArrowRight' ? 5 : -5));
          }}
        >
          <div className="iceberg-orbits" aria-hidden="true"><i /></div>
          <div className="iceberg-model" ref={modelRef}>
            <div className="iceberg-art" aria-hidden="true" ref={revealOnEntry}>
              {['crest', 'base'].map(part => (
                <div className={`iceberg-art-slice iceberg-art-${part}`} key={part}>
                  <img src="/assets/engineering-iceberg.webp" width="1122" height="1402" alt="" loading="lazy" decoding="async" draggable={false} />
                </div>
              ))}
            </div>
            <Waterline />
            <div className="iceberg-surface iceberg-layer">
              <PanelTop className="iceberg-layer-icon" strokeWidth={1.55} aria-hidden="true" />
              <span>UI &amp; UX</span>
            </div>
            <ul className="iceberg-strata" ref={revealOnEntry}>
              {layers.map(({ Icon, label, keywords }) => (
                <li className="iceberg-stratum iceberg-layer" key={label}>
                  <div className="iceberg-stratum-heading">
                    <Icon className="iceberg-layer-icon" strokeWidth={1.55} aria-hidden="true" />
                    <span>{t(label)}</span>
                  </div>
                  <span className="iceberg-stratum-keywords">{t(keywords)}</span>
                </li>
              ))}
            </ul>
          </div>
          <span className="iceberg-tip-note" aria-hidden="true">{t("Visible tip")}</span>
          <span className="iceberg-depth-note" aria-hidden="true">{t("Engineering")}<br />{t("beneath")}</span>
        </div>
      </div>
    </section>
  );
}
