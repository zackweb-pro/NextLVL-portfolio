import { revealOnEntry } from './revealOnEntry';
import { useLanguage } from '../language';
import { type PointerEvent } from 'react';
import { ArrowUpRight, LockKeyhole } from 'lucide-react';
import type { PortfolioProject, Project } from '../data/projectCaseStudies';

function positionPreview(event: PointerEvent<HTMLButtonElement>) {
  if (event.pointerType === 'touch' || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const row = event.currentTarget;
  const box = row.getBoundingClientRect();
  const frame = row.querySelector<HTMLElement>('.index-preview')!;
  const halfWidth = frame.offsetWidth / 2;
  const halfHeight = frame.offsetHeight / 2;
  const x = Math.max(halfWidth, Math.min(event.clientX - box.left, box.width - halfWidth));
  const y = Math.max(halfHeight + 10, Math.min(event.clientY, innerHeight - halfHeight - 10));
  row.style.setProperty('--preview-x', x + 'px');
  row.style.setProperty('--preview-y', (y - box.top) + 'px');
  row.dataset.preview = 'pointer';
}

export default function ProjectIndex({ projects, onOpen }: { projects: PortfolioProject[]; onOpen: (project: Project) => void }) {
  const { t } = useLanguage();
  if (!projects.length) return null;
  return (
    <div className="project-index">
      <div className="index-head" aria-hidden="true"><span>{t("Project")}</span><span>{t("Category")}</span><span>{t("Project focus")}</span></div>
      <ul className="index-list">
        {projects.map(project => {
          const columns = <>
            <span className="index-title">{t(project.title)}</span>
            <span className="index-category">{project.confidential ? t('Private project') : project.categories.map(category => t(category)).join(' / ')}</span>
            <span className="index-focus">{t(project.tag)}</span>
          </>;
          return <li key={project.slug} ref={revealOnEntry}>
            {project.confidential
              ? <div className="index-row index-private">{columns}<LockKeyhole size={17} aria-label={t("Confidential")} /></div>
              : <button type="button" className="index-row index-open" aria-label={t(`View project: ${project.title}`, `Voir le projet ${t(project.title)}`)} aria-haspopup="dialog"
                  onPointerEnter={positionPreview} onPointerMove={positionPreview}
                  onPointerLeave={event => { delete event.currentTarget.dataset.preview; }}
                  onKeyDown={event => { if (event.key === 'Escape') event.currentTarget.dataset.preview = 'dismissed'; }}
                  onBlur={event => { delete event.currentTarget.dataset.preview; }}
                  onClick={event => { event.currentTarget.dataset.preview = 'dismissed'; onOpen(project); }}>
                  {columns}<ArrowUpRight size={19} strokeWidth={1.4} aria-hidden="true" />
                  <span className="index-preview" aria-hidden="true">
                    <img src={project.image} alt="" loading="lazy" decoding="async" />
                    <span className="index-view">{t("View")}</span>
                  </span>
                </button>}
          </li>;
        })}
      </ul>
    </div>
  );
}
