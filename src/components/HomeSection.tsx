import { useLanguage } from '../language';
import type { PointerEvent, RefObject } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { revealOnEntry } from './revealOnEntry';
import '../styles/HeroSection.css';

type HomeSectionProps = { heroRef: RefObject<HTMLElement | null> };

const tech = [
  { src: '/assets/java-logo.png', label: 'Java', cat: 'Backend' },
  { src: '/assets/spring-logo.png', label: 'Spring Boot', cat: 'Framework' },
  { src: '/assets/react-logo.png', label: 'React', cat: 'Frontend' },
  { src: '/assets/Flutter_logo.webp', label: 'Flutter', cat: 'Mobile' },
  { src: '/assets/postgres-logo.png', label: 'PostgreSQL', cat: 'Database' },
  { src: '/assets/Docker_logo.webp', label: 'Docker', cat: 'DevOps' },
];

function tiltPortrait(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== 'mouse' || !matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
  const stage = event.currentTarget;
  const bounds = stage.getBoundingClientRect();
  stage.style.setProperty('--portrait-x', ((event.clientX - bounds.left) / bounds.width * 2 - 1).toFixed(3));
  stage.style.setProperty('--portrait-y', ((event.clientY - bounds.top) / bounds.height * 2 - 1).toFixed(3));
}

function restPortrait(event: PointerEvent<HTMLDivElement>) {
  event.currentTarget.style.removeProperty('--portrait-x');
  event.currentTarget.style.removeProperty('--portrait-y');
}

export default function HomeSection({ heroRef }: HomeSectionProps) {
  const { t } = useLanguage();
  return (
    <section className="hero reference-hero stack-hero" id="home" ref={heroRef}>
      <nav className="hero-top-nav" aria-label={t("Primary navigation")}>
        <a className="is-active" href="#home" aria-current="page">{t("Home")}</a>
        <a href="#projects">{t("Projects")}</a>
        <a href="#engineering">{t("Engineering")}</a>
        <a href="#experience">{t("Experience")}</a>
        <a href="#education">{t("Education")}</a>
        <a href="#certifications">Certifications</a>
        <a href="#contact">{t("Contact")}</a>
      </nav>

      <div className="reference-grid" aria-hidden="true" />
      <div className="hero-tree-light" aria-hidden="true" />

      <div className="hero-layout">
        <div className="hero-left">
          <div className="reference-copy" ref={revealOnEntry}>
            <div className="reference-kicker">
              <span className="kicker-pulse" /> {t("Delivery software engineer")}
            </div>
            <h1>
              <span className="hero-line">{t("Building digital")}</span>{' '}
              <span className="hero-line"><em>{t("experiences")}</em></span>{' '}
              <span className="hero-line">{t("that make you")}</span>{' '}
              <span className="hero-line">{t("go woooow!")}</span>
            </h1>
            <p>
              {t("Specialized in high-performance web systems, resilient APIs,")}<br className="desktop-break" />
              {' '}{t("and crafted user interfaces that leave a lasting impression.")}
            </p>
            <div className="reference-actions">
              <a className="reference-primary" href="#projects">
                {t("View work")} <ArrowUpRight size={15} />
              </a>
              <a className="reference-secondary" href="#contact">
                {t("Let's talk")} <ArrowUpRight size={15} />
              </a>
            </div>
          </div>

          <div className="tech-dock-wrapper" ref={revealOnEntry}>
            <div className="tech-dock-label">{t("Tech stack & core tooling")}</div>
            <div className="tech-dock">
              {tech.map(({ src, label, cat }) => (
                <div className="dock-item" key={label}>
                  <div className="dock-icon-wrap">
                    <img src={src} alt={label} />
                  </div>
                  <div className="dock-tooltip">
                    <strong>{label}</strong>
                    <span>{cat}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="hero-right">
          <div className="portrait-stage" ref={revealOnEntry} onPointerMove={tiltPortrait} onPointerLeave={restPortrait}>
            <div className="portrait-dot-field" aria-hidden="true" />
            <div className="portrait-orbit" aria-hidden="true">
              <svg viewBox="0 0 100 100" focusable="false">
                <circle cx="50" cy="50" r="49.6" pathLength="1" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>

            <div className="portrait-note" aria-hidden="true">
              <span>ENSIAS</span>
              <em>{t("Graduate")}</em>
              <small>2026</small>
            </div>

            <figure className="portrait-photo-card">
              <div className="portrait-image-shell">
                <img
                  src="/assets/IMG_4640.JPG"
                  alt={t("Zakaria Oumghar wearing his graduation gown")}
                  className="portrait-img"
                />
              </div>
              <figcaption className="portrait-nameplate">
                <span>Zakaria Oumghar</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
