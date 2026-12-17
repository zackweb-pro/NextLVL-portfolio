import { portfolioTitle, useLanguage } from '../language';
import { useEffect, useRef, type CSSProperties } from 'react';
import { Code2, Gamepad2, Globe, Layers3, X } from 'lucide-react';
import type { Project } from '../data/projectCaseStudies';
import ProjectArchitecture from './ProjectArchitecture';
import LanguageSwitch from './LanguageSwitch';
import '../styles/ProjectDetails.css';

type ProjectDetailsProps = { project: Project; nextProject: Project; onClose: () => void; onNext: () => void };

export default function ProjectDetails({ project, nextProject, onClose, onNext }: ProjectDetailsProps) {
  const { language, t } = useLanguage();
  const displayTitle = t(project.title);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const primaryLink = project.sources.find(source => source.kind === 'Chrome Web Store' && source.href) ?? project.sources.find(source => source.kind === 'Repository' && source.href);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      document.title = portfolioTitle(document.documentElement.lang === 'fr' ? 'fr' : 'en');
    };
  }, []);

  useEffect(() => {
    document.title = `${displayTitle} — Zakaria Oumghar`;
  }, [displayTitle, language]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'instant' });
  }, [project.slug]);

  const goToSection = (id: string) => {
    const scroll = scrollRef.current;
    const section = scroll?.querySelector(`#${id}`);
    if (!scroll || !section) return;
    const heading = section.querySelector('.case-section-heading') ?? section;
    const headerHeight = scroll.querySelector('.case-topbar')?.getBoundingClientRect().height ?? 76;
    const top = heading.getBoundingClientRect().top - scroll.getBoundingClientRect().top + scroll.scrollTop - headerHeight - 24;
    scroll.scrollTo({ top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };

  return (
    <dialog className="project-details-dialog" ref={dialogRef} data-project={project.slug} aria-labelledby="case-study-title" onCancel={event => { event.preventDefault(); onClose(); }} style={{ '--case-accent': project.accent } as CSSProperties}>
      <div className="case-study-scroll" ref={scrollRef}>
        <header className="case-topbar">
          <button className="case-back" type="button" onClick={onClose}>{t("All work")}</button>
          <span className="case-wordmark">ZACKWEB<span> {t("/ Selected work")}</span></span>
          <div className="case-topbar-tools">
            <LanguageSwitch />
            <button className="case-close" type="button" onClick={onClose} aria-label={t("Close project details")}><X size={20} /></button>
          </div>
        </header>
        <main className="case-study">
          <section className="case-intro">
            <div className="case-eyebrow"><span>{t(project.tag)}</span><span>{t(project.context)}</span></div>
            <h1 id="case-study-title">{t(project.headline).split('\n').map((line, index) => <span key={line} className={index ? 'case-title-soft' : ''}>{line}</span>)}</h1>
            <div className="case-intro-bottom">
              <p>{t(project.desc)}</p>
              {project.game?.play
                ? <a className="case-primary-link" href={project.game.play} target="_blank" rel="noreferrer"><Gamepad2 size={20} />{t('Play the game', 'Jouer')}</a>
                : primaryLink && <a className="case-primary-link" href={primaryLink.href} target="_blank" rel="noreferrer">{primaryLink.kind === 'Chrome Web Store' ? <Globe size={17} /> : <Code2 size={17} />}{t(primaryLink.kind === 'Chrome Web Store' ? 'View published extension' : 'Explore the source')}</a>}
            </div>
          </section>

          <figure className="case-product-figure">
            <div className="case-product-frame">
              {project.game
                ? <video key={project.slug} controls playsInline preload="none" poster={project.image} src={project.game.trailer} aria-label={t('Game trailer', 'Bande-annonce du jeu')}>
                    <track kind="captions" src={project.game.captions} srcLang="en" label="English" />
                  </video>
                : <img src={project.image} alt={t(`${project.title} application interface`, `Interface de ${displayTitle}`)} />}
            </div>
            <figcaption>
              <span>{project.game ? t('Trailer · 32 seconds · Includes the ending', 'Bande-annonce · 32 secondes · Dévoile la fin du jeu') : displayTitle}</span>
              <span>{project.game ? t('Keyboard or touch in landscape', 'Clavier ou écran tactile en mode paysage') : t('Product interface')}</span>
            </figcaption>
          </figure>

          <nav className="case-section-nav" aria-label={t("Case study sections")}>
            <button type="button" onClick={() => goToSection('case-overview')}>{t("The project")}</button>
            <button type="button" onClick={() => goToSection('case-architecture')}>Architecture</button>
            <button type="button" onClick={() => goToSection('case-decisions')}>{t("Engineering notes")}</button>
          </nav>

          <section className="case-overview case-section" id="case-overview">
            <div className="case-section-heading"><span className="case-label">{t("The project")}</span><h2>{t("Beyond the interface.")}</h2></div>
            <div className="case-overview-grid"><article><span className="case-label">{t("The challenge")}</span><p>{t(project.challenge)}</p></article><article><span className="case-label">{t("The deliverable")}</span><p>{t(project.delivery)}</p></article></div>
            <div className="case-contribution"><div><Code2 size={21} /><h3>{t("My contribution")}</h3></div><p>{t(project.contribution)}</p></div>
            <div className="case-capabilities">{project.capabilities.map(item => <article key={item.title}><span className="case-capability-mark" aria-hidden="true" /><h3>{t(item.title)}</h3><p>{t(item.text)}</p></article>)}</div>
          </section>

          <section className="case-section" id="case-architecture">
            <div className="case-section-heading"><span className="case-label"><Layers3 size={16} /> {t("System architecture")}</span><h2>{t(project.architecture.title)}</h2><p>{t("A closer look at the components, boundaries, and connections behind the experience.")}</p></div>
            <ProjectArchitecture key={project.slug} project={project} />
          </section>

          <section className="case-section" id="case-decisions">
            <div className="case-section-heading"><span className="case-label">{t("Engineering notes")}</span><h2>{t("The details do the work.")}</h2></div>
            <div className="case-decision-list">{project.decisions.map(item => <article key={item.title}><h3>{t(item.title)}</h3><p>{t(item.text)}</p></article>)}</div>
            <div className="case-stack"><span className="case-label">{t("The working stack")}</span><div>{project.stack.map(item => <span key={item}>{item}</span>)}</div></div>
          </section>

          <footer className="case-footer"><div><span className="case-label">{t("Keep exploring")}</span><button type="button" onClick={onNext}>{t(nextProject.title)}<span>{t("View next project")}</span></button></div><button className="case-return" type="button" onClick={onClose}>{t("Back to all work")}</button></footer>
        </main>
      </div>
    </dialog>
  );
}
