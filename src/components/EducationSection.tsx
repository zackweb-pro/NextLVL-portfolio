import { revealOnEntry } from './revealOnEntry';
import { useLanguage } from '../language';
import { ArrowUpRight } from 'lucide-react';
import StickySection from './StickySection';
import '../styles/EducationSection.css';

const education = [
  {
    id: 'ensias',
    stage: 'The specialization',
    name: 'ENSIAS',
    institution: 'National School of Computer Science and Systems Analysis',
    degree: 'Engineering Degree in Software Engineering',
    period: '2023–2026',
    location: 'Rabat, Morocco',
    imageAlt: 'Ink and watercolor drawing of the ENSIAS entrance with twin brick arches and an evergreen tree.',
    reference: 'https://www.moroccodemia.com/en/computing-studies-in-morocco/',
  },
  {
    id: 'settat',
    stage: 'The discipline',
    name: 'CPGE',
    institution: 'Preparatory Classes for Grandes Écoles',
    degree: 'Technology and Industrial Sciences (TSI)',
    period: '2021–2023',
    location: 'Lycée Technique, Settat',
    imageAlt: 'Ink and watercolor drawing of Lycée Technique Settat’s courtyard, with its palms, cypresses, and salmon-colored buildings.',
    reference: 'https://www.marocetude.com/adresse/annuaire/lycee-technique-settat-settat/',
  },
  {
    id: 'imam-malik',
    stage: 'The foundation',
    name: 'Imam Malik Technical High School',
    degree: 'Baccalaureate in Technical Sciences · Electrical Engineering',
    period: '2018–2021',
    location: 'Berrechid, Morocco',
    imageAlt: 'Ink and watercolor drawing of Imam Malik Technical High School, with its ochre-and-blue wall mural and courtyard.',
    reference: 'https://lyceetim.wixsite.com/lyceetim',
  },
];

// Use the painted elements of the same print at every breakpoint.
const illustrations = {
  landscape: '0 0 2172 257',
  circle: '72 267 328 332',
  laurel: '432 402 60 51',
  gate: '892 305 303 272',
};

function HonorArt({ name }: { name: keyof typeof illustrations }) {
  return (
    <svg className={`honor-art honor-art--${name}`} viewBox={illustrations[name]} aria-hidden="true">
      <image href="/assets/education-honors.webp" width="2172" height="724" />
    </svg>
  );
}

function AcademicHonors() {
  const { t } = useLanguage();
  return (
    <dl className="education-honors" aria-label={t("Academic distinctions")}>
      <div className="honor-bac">
        <dt>{t("STE Baccalaureate", "Baccalauréat STE")}</dt>
        <dd className="honor-score">
          <HonorArt name="circle" />
          <span>{t("17.42", "17,42")}</span>
          <small>/20</small>
        </dd>
        <dd><HonorArt name="laurel" /><span><em>2<sup>{t("nd", "e")}</sup></em> {t("in the province", "de la province")}</span></dd>
        <dd>
          <HonorArt name="laurel" />
          <span><em>1<sup>{t("st", "er")}</sup></em> {t("in Casablanca-Settat", "en Casablanca-Settat")}
            <small>{t("Engineering Science", "Sciences de l’ingénieur")}</small>
          </span>
        </dd>
      </div>
      <div className="honor-percentile">
        <dt>CNC · TSI · 2023</dt>
        <dd>
          <HonorArt name="gate" />
          <span>Top <em>{t("22%", "22 %")}</em></span>
        </dd>
      </div>
    </dl>
  );
}

export default function EducationSection() {
  const { t } = useLanguage();
  return (
    <StickySection id="education" className="section stack-section education-section">
      <header className="education-atlas-heading" ref={revealOnEntry}>
        <HonorArt name="landscape" />
        <span className="sec-tag">{t("/ Education · 2018–2026")}</span>
        <h2 id="education-title" className="sec-title">{t("Built from")} <em>{t("the ground up.")}</em></h2>
        <AcademicHonors />
        <p>{t("My path from technical sciences and preparatory classes to software engineering at ENSIAS.")}</p>
      </header>

      <ol className="education-atlas" aria-labelledby="education-title">
        {education.map(school => (
          <li key={school.id} className="education-tier" ref={revealOnEntry}>
            <figure className={`education-campus education-campus--${school.id}`}>
              <img
                className="education-campus-art education-campus-art--light"
                src={`/assets/education-${school.id}.webp`}
                alt={t(school.imageAlt)}
                width="1800"
                height="600"
                loading="lazy"
                decoding="async"
              />
              <img
                className="education-campus-art education-campus-art--dark"
                src={`/assets/education-${school.id}-dark.png`}
                alt={t(school.imageAlt)}
                width="2172"
                height="724"
                loading="lazy"
                decoding="async"
              />
            </figure>
            <div className="education-record">
              <span className="education-leader" aria-hidden="true" />
              <p className="education-stage">{t(school.stage)}</p>
              <h3>{t(school.name)}</h3>
              {school.institution && <p className="education-institution">{t(school.institution)}</p>}
              <p className="education-degree">{t(school.degree)}</p>
              <p className="education-date">{school.period}</p>
              <p className="education-campus-meta">
                <span>{t(school.location)}</span>
              </p>
              <a
                className="education-photo-credit"
                href={school.reference}
                aria-label={t(`Campus photo reference for ${school.name}`, `Photo de référence du campus : ${t(school.name)}`)}
                target="_blank"
                rel="noreferrer"
              >
                {t("Photo reference")} <ArrowUpRight size={12} aria-hidden="true" />
              </a>
            </div>
          </li>
        ))}
      </ol>

    </StickySection>
  );
}
