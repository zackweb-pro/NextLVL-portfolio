import { useEffect, useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { PROJECTS, type Project } from '../data/projectCaseStudies';
import ProjectDetails from './ProjectDetails';
import ProjectIndex from './ProjectIndex';

const FILTERS = ['All work', 'Web applications', 'Mobile applications', 'Extensions', 'Other'];
const featuredOrder = ['ourbusway', 'pipelinex', 'inforisk'];
const indexProjects = [
  ...featuredOrder.flatMap(slug => PROJECTS.filter(project => project.slug === slug)),
  ...PROJECTS.filter(project => !featuredOrder.includes(project.slug)),
];
const caseStudies = PROJECTS.filter((project): project is Project => !project.confidential);

export default function ProjectsSection() {
  const [filter, setFilter] = useState('All work');
  const [selectedSlug, setSelectedSlug] = useState(() => window.location.hash.startsWith('#project/') ? window.location.hash.slice(9) : null);
  const selectedProject = caseStudies.find(project => project.slug === selectedSlug);
  const nextProject = caseStudies[(caseStudies.findIndex(project => project.slug === selectedSlug) + 1) % caseStudies.length];
  const filteredProjects = indexProjects.filter(project => filter === 'All work' || project.categories.includes(filter));
  const projectCount = filteredProjects.length;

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

  return (
    <div className="projects-scroll-shell" id="projects">
      <section className="projects-section" aria-labelledby="projects-title">
        <header className="projects-head">
          <span className="sec-tag">/ Selected work · 2024–26</span>
          <h2 className="sec-title" id="projects-title">Project <em>index.</em></h2>
        </header>

        <div className="projects-toolbar">
          <span className="projects-count">{projectCount} {projectCount === 1 ? 'project' : 'projects'}</span>
          <div className="gallery-filter">
            <select aria-label="Project category" value={filter} onChange={event => setFilter(event.target.value)}>
              {FILTERS.map(category => {
                const count = category === 'All work' ? PROJECTS.length : PROJECTS.filter(p => p.categories.includes(category)).length;
                return <option key={category} value={category}>{category} ({count})</option>;
              })}
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </div>
        </div>

        {projectCount
          ? <ProjectIndex key={filter} projects={filteredProjects} onOpen={openProject} />
          : <p className="projects-empty">No projects in this category yet.</p>}

        <footer className="projects-actions">
          <a href="https://github.com/zackweb-pro" target="_blank" rel="noreferrer">More on GitHub <ArrowUpRight size={15} /></a>
        </footer>
      </section>
      {selectedProject && <ProjectDetails project={selectedProject} nextProject={nextProject} onClose={closeProject} onNext={openNextProject} />}
    </div>
  );
}
