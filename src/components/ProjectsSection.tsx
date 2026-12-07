import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ExternalLink, LockKeyhole } from 'lucide-react';
import { PROJECTS, type PortfolioProject, type Project } from '../data/projectCaseStudies';
import ProjectDetails from './ProjectDetails';

const FILTERS = ['All work', 'Web applications', 'Mobile applications', 'Extensions', 'Other'];
const FEATURED_COUNT = 3;
const caseStudies = PROJECTS.filter((project): project is Project => !project.confidential);

export default function ProjectsSection() {
  const gridRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState('All work');
  const [showAll, setShowAll] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState(() => window.location.hash.startsWith('#project/') ? window.location.hash.slice(9) : null);
  const selectedProject = caseStudies.find(project => project.slug === selectedSlug);
  const nextProject = caseStudies[(caseStudies.findIndex(project => project.slug === selectedSlug) + 1) % caseStudies.length];
  const filteredProjects = PROJECTS.filter(project => filter === 'All work' || project.categories.includes(filter));
  const visibleProjects = showAll ? filteredProjects : filteredProjects.slice(0, FEATURED_COUNT);
  const projectCount = filteredProjects.length;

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
          <div>
            <p className="projects-kicker">/ Selected work · 2024–26</p>
            <h2 id="projects-title">Built by <em>Zackweb.</em></h2>
          </div>
          <p className="projects-intro">A collection of digital products, academic work, and personal projects that turn ideas into working systems.</p>
        </header>

        <div className="projects-toolbar">
          <div className="project-filters" role="group" aria-label="Project filters">
            {FILTERS.map(current => {
              const count = current === 'All work' ? PROJECTS.length : PROJECTS.filter(project => project.categories.includes(current)).length;
              return (
                <button key={current} className="filter-btn" type="button" aria-pressed={filter === current} aria-controls="project-grid" onClick={() => selectFilter(current)}>
                  {current} <span>{String(count).padStart(2, '0')}</span>
                </button>
              );
            })}
          </div>
          <p className="projects-count" role="status">{projectCount} {projectCount === 1 ? 'project' : 'projects'}</p>
        </div>

        <div className="proj-grid" id="project-grid" ref={gridRef}>
          {visibleProjects.map(project => <ProjectCard key={project.slug} project={project} onOpen={openProject} />)}
          {projectCount === 0 && <p className="projects-empty">No public case studies in this category yet.</p>}
        </div>

        <div className="projects-actions">
          {projectCount > FEATURED_COUNT && !showAll && (
            <button className="projects-more-card" type="button" aria-controls="project-grid" onClick={revealAllProjects}>
              View all {projectCount} projects <ArrowRight size={17} aria-hidden="true" />
            </button>
          )}
          <a href="https://github.com/zackweb-pro" target="_blank" rel="noreferrer" className="all-work-link">
            More on GitHub <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </section>
      {selectedProject && <ProjectDetails project={selectedProject} nextProject={nextProject} onClose={closeProject} onNext={openNextProject} />}
    </div>
  );
}

function ProjectCard({ project, onOpen }: { project: PortfolioProject; onOpen: (project: Project) => void }) {
  return (
    <article className="proj-card">
      <span className="pc-num" aria-hidden="true">{project.n}</span>
      {project.confidential ? (
        <div className="project-art confidential-art" aria-hidden="true">
          <div className="sealed-document">
            <LockKeyhole size={34} strokeWidth={1.5} />
            <span>{project.title}</span>
            <small>{project.tag}</small>
          </div>
        </div>
      ) : (
        <div className="project-art">
          <img className="project-art-image" src={project.image} alt="" loading="lazy" decoding="async" />
        </div>
      )}
      <div className="pc-body">
        <div className="pc-top">
          <span>{project.confidential ? 'Private project' : project.tag}</span>
          {project.confidential && <span className="pc-badge">{project.tag}</span>}
        </div>
        <h3 className="pc-title" tabIndex={-1}>{project.title}</h3>
        <p className="pc-desc">{project.desc}</p>
        {!project.confidential && (
          <ul className="pc-stack" aria-label="Technology stack">
            {(project.cardStack ?? project.stack).map(tag => <li key={tag}>{tag}</li>)}
          </ul>
        )}
      </div>
      {project.confidential ? (
        <div className="confidential-status"><LockKeyhole size={19} aria-hidden="true" /> Private case study</div>
      ) : (
        <button className="project-case-open" type="button" onClick={() => onOpen(project)} aria-label={`Explore project: ${project.title}`} aria-haspopup="dialog">
          <ExternalLink size={19} aria-hidden="true" />
          Explore project
          <ArrowRight className="project-case-arrow" size={21} aria-hidden="true" />
        </button>
      )}
    </article>
  );
}
