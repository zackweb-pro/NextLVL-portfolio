import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, X } from 'lucide-react';
import StickySection from './StickySection';
import '../styles/CertificationsSection.css';

const CERTIFICATE_PATH = '/assets/certifications/';

const certifications = [
  { title: 'Responsive Web Design', issuer: 'freeCodeCamp', file: 'responsive_web_design_freecodecamp_300hr.png' },
  { title: 'Data Analytics', issuer: 'IBM SkillsBuild', file: 'IBMDesign20260813-20-29uiqn-1.png' },
  { title: 'Artificial Intelligence Analyst', issuer: 'IBM SkillsBuild', file: 'IBMDesign20260813-20-92v8e9-1.png' },
  { title: 'React (Basic)', issuer: 'HackerRank', file: 'react_basic certificate-1.png' },
  { title: 'JavaScript (Intermediate)', issuer: 'HackerRank', file: 'javascript_intermediate certificate-1.png' },
  { title: 'JavaScript & jQuery', issuer: 'Eduonix', file: 'javascript_jquery_eduonix.jpg' },
  { title: 'Microcontrollers & IoT', issuer: 'Orange Digital Center', file: 'microservices_iot_orange.png' },
  { title: 'Python (Basic)', issuer: 'HackerRank', file: 'python_basic_hackerrank.png' },
  { title: 'SQL (Intermediate)', issuer: 'HackerRank', file: 'sql_intermediate certificate-1.png' },
];

export default function CertificationsSection() {
  const [selected, setSelected] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const openerScroll = useRef<{ left: number; top: number } | null>(null);
  const credential = selected === null ? null : certifications[selected];

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (selected !== null && dialog && !dialog.open) dialog.showModal();
  }, [selected]);

  function openCertificate(index: number, trigger: HTMLButtonElement) {
    triggerRef.current = trigger;
    openerScroll.current = { left: window.scrollX, top: window.scrollY };
    trigger.focus({ preventScroll: true });
    setSelected(index);
  }

  function restoreCertificatePosition() {
    const position = openerScroll.current;
    const trigger = triggerRef.current;
    openerScroll.current = null;
    triggerRef.current = null;
    setSelected(null);
    trigger?.focus({ preventScroll: true });
    if (position) window.scrollTo({ ...position, behavior: 'instant' });
  }

  function stepCertificate(direction: number) {
    setSelected(index => index === null ? null : (index + direction + certifications.length) % certifications.length);
  }

  return (
    <StickySection id="certifications" className="section stack-section certifications-section">
      <header className="credentials-heading">
        <span className="sec-tag">/ Certifications</span>
        <h2 className="sec-title" id="credentials-title">Proof of <em>practice.</em></h2>
        <p>Credentials in web development, data analytics, artificial intelligence, and software fundamentals.</p>
      </header>

      <div className="credential-display">
        <div className="credential-cabinet">
          <ul className="credential-shelves" aria-labelledby="credentials-title">
            {certifications.map((certification, index) => (
              <li key={certification.file}>
                <button
                  type="button"
                  className="credential-mount"
                  aria-haspopup="dialog"
                  onClick={event => openCertificate(index, event.currentTarget)}
                >
                  <span className="credential-preview">
                    <img
                      src={`${CERTIFICATE_PATH}previews/${certification.file.replace(/\.(png|jpg)$/, '.webp')}`}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <span className="credential-caption">
                    <span className="credential-name">{certification.title}</span>
                    <span className="credential-issuer">{certification.issuer}</span>
                    <Maximize2 size={13} aria-hidden="true" className="credential-enlarge" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <a className="credentials-more" href="https://www.linkedin.com/in/zakaria-oumghar-gl" target="_blank" rel="noreferrer">
        More credentials on LinkedIn <ArrowUpRight size={14} aria-hidden="true" />
      </a>

      <dialog
        ref={dialogRef}
        className="credential-viewer"
        aria-labelledby="credential-viewer-title"
        onClick={event => {
          if (event.currentTarget === event.target) event.currentTarget.close();
        }}
        onClose={restoreCertificatePosition}
        onKeyDown={event => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          stepCertificate(event.key === 'ArrowLeft' ? -1 : 1);
        }}
      >
        {credential && selected !== null && (
          <div className="credential-viewer-sheet">
            <header className="credential-viewer-header">
              <div>
                <p>{credential.issuer}</p>
                <h3 id="credential-viewer-title">{credential.title}</h3>
              </div>
              <button type="button" aria-label="Close certificate" onClick={() => dialogRef.current?.close()}>
                <X size={22} aria-hidden="true" />
              </button>
            </header>
            <div className="credential-document">
              <img src={`${CERTIFICATE_PATH}${credential.file}`} alt={`${credential.title} certificate from ${credential.issuer}`} />
            </div>
            <footer className="credential-viewer-actions">
              <div className="credential-viewer-nav">
                <button type="button" aria-label="Previous certificate" onClick={() => stepCertificate(-1)}>
                  <ArrowLeft size={18} aria-hidden="true" />
                </button>
                <span aria-live="polite">{selected + 1} / {certifications.length}</span>
                <button type="button" aria-label="Next certificate" onClick={() => stepCertificate(1)}>
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </div>
              <a href={`${CERTIFICATE_PATH}${credential.file}`} target="_blank" rel="noreferrer">
                View original <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </footer>
          </div>
        )}
      </dialog>
    </StickySection>
  );
}
