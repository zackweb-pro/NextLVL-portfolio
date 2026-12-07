import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { ArrowRight, FileText, LockKeyhole } from 'lucide-react';
import { PROJECTS, type PortfolioProject, type Project } from '../data/projectCaseStudies';
import ProjectDetails from './ProjectDetails';

const FILTERS = ['All work', 'Web applications', 'Mobile applications', 'Extensions', 'Other'];
const caseStudies = PROJECTS.filter((project): project is Project => !project.confidential);
type ProjectsSectionProps = { filter: string; setFilter: (filter: string) => void };

export default function ProjectsSection({ filter, setFilter }: ProjectsSectionProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const dragState = useRef({ active: false, startX: 0, scrollLeft: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState(() => window.location.hash.startsWith('#project/') ? window.location.hash.slice(9) : null);
  const selectedProject = caseStudies.find(project => project.slug === selectedSlug);
  const nextProject = caseStudies[(caseStudies.findIndex(project => project.slug === selectedSlug) + 1) % caseStudies.length];
  const filteredProjects = PROJECTS.filter(project => filter === 'All work' || project.categories.includes(filter));
  const visibleProjects = showAll ? filteredProjects : filteredProjects.slice(0, 3);
  const hiddenCount = filteredProjects.length - visibleProjects.length;

  useEffect(() => {
    const synchronizeProject = () => {
      const slug = window.location.hash.startsWith('#project/') ? window.location.hash.slice(9) : null;
      if (PROJECTS.some(project => project.slug === slug && project.confidential)) {
        window.history.replaceState(null, '', '#projects');
        setFilter('All work');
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
  }, [setFilter]);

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
    setFilter(nextFilter);
    setShowAll(false);
    viewportRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
  };

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    if (window.matchMedia('(max-width: 768px)').matches) return;
    if ((event.target as HTMLElement).closest('button, a')) return;
    const viewport = viewportRef.current;
    if (!viewport) return;
    dragState.current = { active: true, startX: event.clientX, scrollLeft: viewport.scrollLeft };
    viewport.setPointerCapture(event.pointerId);
    setIsDragging(true);
  };

  const moveDrag = (event: PointerEvent<HTMLDivElement>) => {
    const viewport = viewportRef.current;
    if (!viewport || !dragState.current.active) return;
    const distance = event.clientX - dragState.current.startX;
    viewport.scrollLeft = dragState.current.scrollLeft - distance;
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;
    dragState.current.active = false;
    if (viewportRef.current?.hasPointerCapture(event.pointerId)) {
      viewportRef.current.releasePointerCapture(event.pointerId);
    }
    setIsDragging(false);
  };

  const revealAllProjects = () => setShowAll(true);

  return <div className="projects-scroll-shell" id="projects">
    <section className="section stack-section projects-section">
      <div className="sec-head projects-head reveal-on-scroll"><div><span className="sec-tag">/ Selected work · 2024—26</span><h2 className="sec-title">Built by <em>Zackweb</em></h2></div><p className="projects-intro">A selection of digital products, academic & work projects.</p></div>
      <div className="project-filters reveal-on-scroll" role="tablist" aria-label="Project filters">
        {FILTERS.map(current => { const count = current === 'All work' ? PROJECTS.length : PROJECTS.filter(project => project.categories.includes(current)).length; return <button key={current} className={`filter-btn ${filter === current ? 'is-active' : ''}`} type="button" onClick={() => selectFilter(current)}>{current} <span>{String(count).padStart(2, '0')}</span></button>; })}
        <a href="https://github.com/zackweb-pro" target="_blank" rel="noreferrer" className="all-work-link">For more projects, visit my GitHub <ArrowRight size={15} /></a>
      </div>
      <div className="project-rail-meta" aria-hidden="true">
        <span>{showAll ? `${filteredProjects.length} projects` : `${visibleProjects.length} featured projects`}</span>
        <span>Drag or scroll to explore <ArrowRight size={13} /></span>
      </div>
      <div
        className={`project-viewport ${isDragging ? 'is-dragging' : ''}`}
        ref={viewportRef}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDragStart={event => event.preventDefault()}
        tabIndex={0}
        aria-label="Projects carousel. Drag horizontally or use the arrow keys to explore."
      >
        <div className="proj-grid project-rail">
          {visibleProjects.map((project, index) => <ProjectCard key={project.n} project={project} index={index} onOpen={openProject} />)}
          {hiddenCount > 0 && <button className="projects-more-card" type="button" onClick={revealAllProjects}>
            <span>03 / {String(filteredProjects.length).padStart(2, '0')} shown</span>
            <strong>See all<br /><em>{hiddenCount} more projects</em></strong>
            <p>Open the complete project collection.</p>
            <i>Explore all <ArrowRight size={16} /></i>
          </button>}
          {visibleProjects.length === 0 && <div className="projects-empty"><strong>No public case studies in this category yet.</strong></div>}
        </div>
      </div>
    </section>
    {selectedProject && <ProjectDetails project={selectedProject} nextProject={nextProject} onClose={closeProject} onNext={openNextProject} />}
  </div>;
}

function ProjectCard({ project, index, onOpen }: { project: PortfolioProject; index: number; onOpen: (project: Project) => void }) {
  return <article className={`proj-card reveal-on-scroll delay-${index + 1}`}>
    {project.confidential
      ? <div className="project-art confidential-art" aria-hidden="true"><div className="sealed-document"><LockKeyhole size={23} strokeWidth={1.5} /><i /><i /></div></div>
      : <div className={`project-art art-${project.type}`} aria-hidden="true"><img className="project-art-image" src={project.image} alt="" loading="lazy" /></div>}
    <div className="pc-body">
      <div className="pc-top"><span className="pc-num">{project.n}</span><span className="pc-tag">{project.tag}</span></div>
      <h3 className="pc-title">{project.title}</h3>
      <p className="pc-desc">{project.desc}</p>
      {!project.confidential && <div className="pc-stack">{project.stack.map(tag => <span key={tag} className="pc-chip">{tag}</span>)}</div>}
    </div>
    {project.confidential ? <div className="confidential-status"><LockKeyhole size={15} aria-hidden="true" /> Private case study</div> :
    <button className="project-case-open" type="button" onClick={() => onOpen(project)} aria-label={`Explore project: ${project.title}`}>
      <span className="project-case-label">Explore project</span>
      <span className="project-case-icon" aria-hidden="true"><FileText size={22} strokeWidth={1.5} /></span>
    </button>}
  </article>;
}
