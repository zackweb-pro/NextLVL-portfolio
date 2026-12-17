import { revealOnEntry } from './revealOnEntry';
import { useLanguage } from '../language';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown, LayoutGrid, List, LockKeyhole } from 'lucide-react';
import { PROJECTS, type PortfolioProject, type Project } from '../data/projectCaseStudies';
import ProjectDetails from './ProjectDetails';
import ProjectIndex from './ProjectIndex';

const FILTERS = ['All work', 'Web applications', 'Mobile applications', 'Extensions', 'Games', 'Other'];
const VIEW_KEY = 'zo-project-view';
type ProjectView = 'gallery' | 'index';

function initialView(): ProjectView {
  try {
    return localStorage.getItem(VIEW_KEY) === 'index' ? 'index' : 'gallery';
  } catch {
    return 'gallery';
  }
}

const featuredOrder = ['ourbusway', 'pipelinex', 'inforisk', 'kasbah-oumghar'];
const FEATURED_COUNT = featuredOrder.length;
const orderedProjects = [
  ...featuredOrder.flatMap(slug => PROJECTS.filter(project => project.slug === slug)),
  ...PROJECTS.filter(project => !featuredOrder.includes(project.slug)),
];
const caseStudies = PROJECTS.filter((project): project is Project => !project.confidential);

export default function ProjectsSection() {
  const { t } = useLanguage();
  const gridRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState('All work');
  const [view, setView] = useState(initialView);
  const [showAll, setShowAll] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState(() => window.location.hash.startsWith('#project/') ? window.location.hash.slice(9) : null);
  const selectedProject = caseStudies.find(project => project.slug === selectedSlug);
  const nextProject = caseStudies[(caseStudies.findIndex(project => project.slug === selectedSlug) + 1) % caseStudies.length];
  const filteredProjects = orderedProjects.filter(project => filter === 'All work' || project.categories.includes(filter));
  const projectCount = filteredProjects.length;
  const galleryProjects = showAll ? filteredProjects : filteredProjects.slice(0, FEATURED_COUNT);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll<HTMLElement>(':scope > *'));
    function packCards() {
      if (!grid) return;
      const gap = parseFloat(getComputedStyle(grid).columnGap);
      const heights = cards.map(card => card.getBoundingClientRect().height);
      cards.forEach((card, index) => {
        card.style.gridRowEnd = `span ${Math.ceil(heights[index] + gap)}`;
      });
      grid.dataset.packed = '';
    }
    packCards();
    const observer = new ResizeObserver(packCards);
    cards.forEach(card => observer.observe(card));
    return () => {
      observer.disconnect();
      delete grid.dataset.packed;
      cards.forEach(card => card.style.removeProperty('grid-row-end'));
    };
  }, [view, filter, showAll]);

  useEffect(() => {
    const synchronizeProject = () => {
      const slug = window.location.hash.startsWith('#project/') ? window.location.hash.slice(9) : null;
      if (PROJECTS.some(project => project.slug === slug && project.confidential)) {
        window.history.replaceState(null, '', '#projects');
        setFilter('All work');
        setShowAll(false);
        setSelectedSlug(null);
        document.getElementById('projects')?.scrollIntoView({ behavior: 'instant' });
        return;
      }
      setSelectedSlug(slug);
    };
    synchronizeProject();
    window.addEventListener('popstate', synchronizeProject);
    window.addEventListener('hashchange', synchronizeProject);
    return () => {
      window.removeEventListener('popstate', synchronizeProject);
      window.removeEventListener('hashchange', synchronizeProject);
    };
  }, []);

  const openProject = (project: Project) => {
    window.history.pushState({ ...window.history.state, projectDetails: true }, '', `#project/${project.slug}`);
    setSelectedSlug(project.slug);
  };

  const closeProject = () => {
    if (window.history.state?.projectDetails) {
      window.history.back();
    } else {
      window.history.replaceState(null, '', '#projects');
      setSelectedSlug(null);
      requestAnimationFrame(() => document.getElementById('projects')?.scrollIntoView({ behavior: 'instant', block: 'start' }));
    }
  };

  const openNextProject = () => {
    window.history.replaceState(window.history.state, '', `#project/${nextProject.slug}`);
    setSelectedSlug(nextProject.slug);
  };

  function selectView(next: ProjectView) {
    setView(next);
    try { localStorage.setItem(VIEW_KEY, next); } catch { /* Keep the choice for this visit. */ }
  }

  function revealAllProjects() {
    setShowAll(true);
    requestAnimationFrame(() => gridRef.current?.querySelectorAll<HTMLElement>('h3')[FEATURED_COUNT]?.focus());
  }

  return (
    <div className="projects-scroll-shell" id="projects">
      <section className="projects-section" aria-labelledby="projects-title">
        <header className="projects-head" ref={revealOnEntry}>
          <span className="sec-tag">{t("/ Selected work · 2024–26")}</span>
          <h2 className="sec-title" id="projects-title">{t('Project', 'Projets')} <em>{view === 'gallery' ? t('gallery', 'en galerie') : t('index', 'en index')}.</em></h2>
        </header>

        <div className="projects-toolbar">
          <div className="gallery-views" role="group" aria-label={t("Project display")}>
            <button type="button" aria-pressed={view === 'gallery'} onClick={() => selectView('gallery')}>
              <LayoutGrid size={15} aria-hidden="true" /> {t("Gallery")}
            </button>
            <button type="button" aria-pressed={view === 'index'} onClick={() => selectView('index')}>
              <List size={17} aria-hidden="true" /> Index
            </button>
          </div>
          <div className="gallery-filter">
            <select aria-label={t("Project category")} value={filter} onChange={event => {
              setFilter(event.target.value);
              setShowAll(false);
            }}>
              {FILTERS.map(category => {
                const count = category === 'All work' ? PROJECTS.length : PROJECTS.filter(p => p.categories.includes(category)).length;
                return <option key={category} value={category}>{t(category)} ({count})</option>;
              })}
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </div>
        </div>

        {projectCount === 0 && <p className="projects-empty">{t("No projects in this category yet.")}</p>}
        {projectCount > 0 && (view === 'index'
          ? <ProjectIndex key={filter} projects={filteredProjects} onOpen={openProject} />
          : <div className={`gallery-collection--gallery ${filter === 'All work' ? 'is-curated' : ''}`} ref={gridRef}>
              {filter === 'All work' && (
                <div className="gallery-featured">
                  {galleryProjects.slice(0, FEATURED_COUNT).map(project => <ProjectCard key={project.slug} project={project} onOpen={openProject} />)}
                </div>
              )}
              {galleryProjects.slice(filter === 'All work' ? FEATURED_COUNT : 0).map(project => <ProjectCard key={project.slug} project={project} onOpen={openProject} />)}
            </div>)}

        <footer className="projects-actions">
          {view === 'gallery' && projectCount > FEATURED_COUNT && !showAll && (
            <button className="projects-more-card" type="button" onClick={revealAllProjects}>
              {t(`View all ${projectCount} projects`, `Voir les ${projectCount} projets`)} <ArrowRight size={16} aria-hidden="true" />
            </button>
          )}
          <a href="https://github.com/zackweb-pro" target="_blank" rel="noreferrer">{t("More on GitHub")} <ArrowUpRight size={15} /></a>
        </footer>
      </section>
      {selectedProject && <ProjectDetails project={selectedProject} nextProject={nextProject} onClose={closeProject} onNext={openNextProject} />}
    </div>
  );
}

function ProjectCard({ project, onOpen }: { project: PortfolioProject; onOpen: (project: Project) => void }) {
  const { t } = useLanguage();
  const preview = useRef<HTMLVideoElement>(null);
  const game = !project.confidential && project.game;
  return (
    <article className={`proj-card ${project.confidential ? 'gallery-private' : 'gallery-screen'}${game ? ' gallery-game' : ''}`} ref={revealOnEntry}
      onPointerEnter={event => {
        if (preview.current && event.pointerType === 'mouse' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          void preview.current.play().catch(() => { /* Keep the poster if playback is unavailable. */ });
        }
      }}
      onPointerLeave={() => {
        if (preview.current && !preview.current.paused) preview.current.load();
      }}>
      <div className="gallery-art" aria-hidden="true">
        {project.confidential
          ? <LockKeyhole size={28} strokeWidth={1.25} />
          : game
            ? <video ref={preview} src={game.preview} poster={project.image} muted playsInline preload="none" />
            : <img src={project.image} alt="" loading="lazy" decoding="async" />}
      </div>
      <div className="gallery-caption">
        <p className="gallery-category">{t(project.confidential ? 'Private project' : project.tag)}</p>
        <h3 tabIndex={-1}>{t(project.title)}</h3>
        {project.confidential
          ? <span className="confidential-status"><LockKeyhole size={13} aria-hidden="true" /> {t('Confidential')}</span>
          : <>
              {game && <p className="gallery-game-summary">{t(game.tagline)}</p>}
              <p className="gallery-stack">{project.stack.slice(0, 3).join(' · ')}</p>
              <button className="project-case-open" type="button" onClick={() => onOpen(project)} aria-label={t(`Explore project: ${project.title}`, `Voir le projet ${t(project.title)}`)} aria-haspopup="dialog">
                <ArrowUpRight size={23} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </>}
      </div>
    </article>
  );
}
