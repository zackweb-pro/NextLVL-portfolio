import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown, LayoutGrid, List, LockKeyhole } from 'lucide-react';
import { PROJECTS, type PortfolioProject, type Project } from '../data/projectCaseStudies';
import ProjectDetails from './ProjectDetails';
import ProjectIndex from './ProjectIndex';

const FILTERS = ['All work', 'Web applications', 'Mobile applications', 'Extensions', 'Other'];
const FEATURED_COUNT = 3;
const featuredOrder = ['ourbusway', 'pipelinex', 'inforisk'];
const galleryProjects = [
  ...featuredOrder.flatMap(slug => PROJECTS.filter(project => project.slug === slug)),
  ...PROJECTS.filter(project => !featuredOrder.includes(project.slug)),
];
const caseStudies = PROJECTS.filter((project): project is Project => !project.confidential);

export default function ProjectsSection() {
  const gridRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState('All work');
  const [view, setView] = useState<'gallery' | 'index'>('gallery');
  const [showAll, setShowAll] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState(() => window.location.hash.startsWith('#project/') ? window.location.hash.slice(9) : null);
  const selectedProject = caseStudies.find(project => project.slug === selectedSlug);
  const nextProject = caseStudies[(caseStudies.findIndex(project => project.slug === selectedSlug) + 1) % caseStudies.length];
  const filteredProjects = galleryProjects.filter(project => filter === 'All work' || project.categories.includes(filter));
  const visibleProjects = showAll || view === 'index' ? filteredProjects : filteredProjects.slice(0, FEATURED_COUNT);
  const projectCount = filteredProjects.length;

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid || view !== 'gallery' || !projectCount) return;
    const cards = Array.from(grid.querySelectorAll<HTMLElement>('.proj-card'));
    const packCards = () => {
      const gap = parseFloat(getComputedStyle(grid).columnGap);
      const heights = cards.map(card => card.getBoundingClientRect().height);
      cards.forEach((card, index) => {
        card.style.gridRowEnd = `span ${Math.ceil(heights[index] + gap)}`;
      });
      grid.dataset.packed = '';
    };
    packCards();
    const observer = new ResizeObserver(packCards);
    cards.forEach(card => observer.observe(card));
    return () => {
      observer.disconnect();
      delete grid.dataset.packed;
      cards.forEach(card => card.style.removeProperty('grid-row-end'));
    };
  }, [view, filter, showAll, projectCount]);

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

  const selectFilter = (nextFilter: string) => {
    if (nextFilter === filter) return;
    setFilter(nextFilter);
    setShowAll(false);
  };

  const revealAllProjects = () => {
    setShowAll(true);
    requestAnimationFrame(() => {
      gridRef.current?.querySelectorAll<HTMLElement>('h3')[FEATURED_COUNT]?.focus();
    });
  };

  return (
    <div className="projects-scroll-shell" id="projects">
      <section className="projects-section" aria-labelledby="projects-title">
        <header className="projects-head">
          <span className="sec-tag">/ Selected work · 2024–26</span>
          <h2 className="sec-title" id="projects-title">Project <em>gallery.</em></h2>
        </header>

        <div className="projects-toolbar">
          <div className="gallery-views" role="group" aria-label="Project display">
            <button type="button" aria-pressed={view === 'gallery'} onClick={() => setView('gallery')}><LayoutGrid size={15} /> Gallery</button>
            <button type="button" aria-pressed={view === 'index'} onClick={() => setView('index')}><List size={17} /> Index</button>
          </div>
          <div className="gallery-filter">
            <select aria-label="Project category" value={filter} onChange={event => selectFilter(event.target.value)}>
              {FILTERS.map(category => {
                const count = category === 'All work' ? PROJECTS.length : PROJECTS.filter(p => p.categories.includes(category)).length;
                return <option key={category} value={category}>{category} ({count})</option>;
              })}
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </div>
        </div>

        <div className={`gallery-collection gallery-collection--${view} ${filter === 'All work' ? 'is-curated' : ''}`} ref={gridRef}>
          {view === 'index'
            ? <ProjectIndex key={filter} projects={visibleProjects} onOpen={openProject} />
            : visibleProjects.map(project => <ProjectCard key={project.slug} project={project} onOpen={openProject} />)}
          {projectCount === 0 && <p className="gallery-empty">No mobile projects in the gallery yet.</p>}
        </div>

        <footer className="projects-actions">
          {view === 'gallery' && projectCount > FEATURED_COUNT && !showAll && (
            <button className="projects-more-card" type="button" onClick={revealAllProjects}>
              View all {projectCount} projects <ArrowRight size={16} />
            </button>
          )}
          <a href="https://github.com/zackweb-pro" target="_blank" rel="noreferrer">More on GitHub <ArrowUpRight size={15} /></a>
        </footer>
      </section>
      {selectedProject && <ProjectDetails project={selectedProject} nextProject={nextProject} onClose={closeProject} onNext={openNextProject} />}
    </div>
  );
}

function ProjectCard({ project, onOpen }: { project: PortfolioProject; onOpen: (project: Project) => void }) {
  return (
    <article className={`proj-card ${project.confidential ? 'gallery-private' : 'gallery-screen'}`}>
      <div className="gallery-art" aria-hidden="true">
        {project.confidential
          ? <LockKeyhole size={28} strokeWidth={1.25} />
          : <img src={project.image} alt="" loading="lazy" decoding="async" />}
      </div>
      <div className="gallery-caption">
        <p className="gallery-category">{project.confidential ? 'Private project' : project.tag}</p>
        <h3 tabIndex={-1}>{project.title}</h3>
        {!project.confidential && <p className="gallery-stack">{project.stack.slice(0, 3).join(' · ')}</p>}
        {project.confidential
          ? <span className="confidential-status"><LockKeyhole size={13} /> Confidential</span>
          : <button className="project-case-open" type="button" onClick={() => onOpen(project)} aria-label={`Explore project: ${project.title}`} aria-haspopup="dialog">
              <ArrowUpRight size={23} strokeWidth={1.5} aria-hidden="true" />
            </button>}
      </div>
    </article>
  );
}
