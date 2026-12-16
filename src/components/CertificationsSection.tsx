import { revealOnEntry } from './revealOnEntry';
import { useLanguage } from '../language';
import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Clock3, CodeXml, Database, Sparkles, X } from 'lucide-react';
import StickySection from './StickySection';
import LanguageSwitch from './LanguageSwitch';
import '../styles/CertificationsSection.css';

const CERTIFICATE_PATH = '/assets/certifications/';
const categories = ['All', 'Web', 'Data', 'AI', 'Fundamentals'] as const;
type Category = typeof categories[number];
type Topic = Exclude<Category, 'All'>;
const categoryIcons = { All: null, Web: CodeXml, Data: Database, AI: Sparkles, Fundamentals: BookOpen };
const topicLabels: Record<Topic, string> = {
  Web: 'Web development',
  Data: 'Data & analytics',
  AI: 'Artificial intelligence',
  Fundamentals: 'Software fundamentals',
};

type Certificate = {
  title: string;
  issuer: string;
  category: Topic;
  description: string;
  file: string;
  size: [width: number, height: number];
  bookmark?: 'left' | 'edge';
  completion?: { date: string; label: string; effort: string };
};

const certifications: Certificate[] = [
  {
    title: 'Responsive Web Design', issuer: 'freeCodeCamp', category: 'Web',
    description: 'A project-based certification in building accessible, responsive pages with semantic HTML, Flexbox, and CSS Grid.',
    file: 'responsive_web_design_freecodecamp_300hr.png', size: [1140, 739],
    completion: { date: '2024-06-19', label: 'Jun 19, 2024', effort: '≈ 300 hours' },
  },
  {
    title: 'Data Analytics', issuer: 'IBM SkillsBuild', category: 'Data',
    description: 'Preparing datasets, applying introductory statistics, and using visualizations to communicate patterns in the data.',
    file: 'IBMDesign20260813-20-29uiqn-1.png', size: [2200, 1700],
    bookmark: 'edge',
  },
  {
    title: 'Artificial Intelligence Analyst', issuer: 'IBM SkillsBuild', category: 'AI',
    description: 'Applied AI with IBM Watson, including machine learning, natural language processing, chatbots, and computer vision.',
    file: 'IBMDesign20260813-20-92v8e9-1.png', size: [2200, 1700],
    bookmark: 'edge',
  },
  {
    title: 'React (Basic)', issuer: 'HackerRank', category: 'Web',
    description: 'A skills assessment covering React components, state, event handling, and basic routing.',
    file: 'react_basic certificate-1.png', size: [3308, 2520],
  },
  {
    title: 'JavaScript (Intermediate)', issuer: 'HackerRank', category: 'Fundamentals',
    description: 'An intermediate JavaScript assessment covering design patterns, promises, and how the event loop handles asynchronous work.',
    file: 'javascript_intermediate certificate-1.png', size: [3308, 2520],
  },
  {
    title: 'JavaScript & jQuery', issuer: 'Eduonix', category: 'Web',
    description: 'An introductory course on adding interactivity to web pages with JavaScript and jQuery.',
    file: 'javascript_jquery_eduonix.jpg', size: [842, 595],
    bookmark: 'left',
  },
  {
    title: 'Microcontrollers & IoT', issuer: 'Orange Digital Center', category: 'Fundamentals',
    description: 'Training from Orange Digital Center Rabat on microcontrollers and the Internet of Things.',
    file: 'microservices_iot_orange.png', size: [960, 566],
  },
  {
    title: 'Python (Basic)', issuer: 'HackerRank', category: 'Fundamentals',
    description: 'A Python skills assessment covering control flow, functions, and built-in data types.',
    file: 'python_basic_hackerrank.png', size: [1600, 1200],
  },
  {
    title: 'SQL (Intermediate)', issuer: 'HackerRank', category: 'Data',
    description: 'An intermediate SQL assessment covering nested queries, grouped results, indexes, and views.',
    file: 'sql_intermediate certificate-1.png', size: [3308, 2520],
  },
];

const previewFor = (item: Certificate) => `${CERTIFICATE_PATH}previews/${item.file.replace(/\.(png|jpg)$/, '.webp')}`;

function CertificatePrint({ item, label }: { item: Certificate; label?: string }) {
  const [width, height] = item.size;
  return (
    <span className="credential-mat" style={{ '--certificate-ratio': width / height } as CSSProperties}>
      <span className="credential-print">
        <img src={CERTIFICATE_PATH + item.file} width={width} height={height} alt={label ?? ''} draggable={false}
          loading="lazy" decoding="async" style={{ backgroundImage: `url("${previewFor(item)}")` }} />
        <span className="credential-ribbon" data-position={item.bookmark} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="M2 4q10 3 20 0M4 10h16M7 6l-1 15M17 6l1 15M12 6v4" />
          </svg>
        </span>
      </span>
    </span>
  );
}

type Turn = { previous: Certificate; direction: number; offset: number };

export default function CertificationsSection() {
  const { t } = useLanguage();
  const [category, setCategory] = useState<Category>('All');
  const [selected, setSelected] = useState(0);
  const [turn, setTurn] = useState<Turn | null>(null);
  const gesture = useRef<{ id: number; x: number; y: number; start: number; width: number } | null>(null);
  const didDrag = useRef(false);
  const [viewerOpen, setViewerOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stripRef = useRef<HTMLUListElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const openerScroll = useRef<{ left: number; top: number } | null>(null);
  const visible = certifications.filter(credential => category === 'All' || credential.category === category);
  const credential = visible[selected];
  const original = CERTIFICATE_PATH + credential.file;
  const documentLabel = t(`${credential.title} certificate from ${credential.issuer}`, `Certificat ${t(credential.title)} délivré par ${credential.issuer}`);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (viewerOpen && dialog && !dialog.open) dialog.showModal();
  }, [viewerOpen]);

  useLayoutEffect(() => {
    const strip = stripRef.current;
    const item = strip?.children[selected];
    if (!strip || !item) return;
    const center = () => {
      const frame = strip.getBoundingClientRect();
      const thumb = item.getBoundingClientRect();
      const midpoint = strip.scrollLeft + thumb.left - frame.left + thumb.width / 2;
      strip.style.setProperty('--marker', `${midpoint}px`);
      strip.scrollTo({ left: midpoint - strip.clientWidth / 2, behavior: 'auto' });
    };
    center();
    const observer = new ResizeObserver(center);
    observer.observe(strip);
    return () => observer.disconnect();
  }, [category, selected]);

  function openCertificate(trigger: HTMLButtonElement) {
    triggerRef.current = trigger;
    openerScroll.current = { left: window.scrollX, top: window.scrollY };
    trigger.focus({ preventScroll: true });
    setViewerOpen(true);
  }

  function restoreCertificatePosition() {
    const position = openerScroll.current;
    const trigger = triggerRef.current;
    openerScroll.current = null;
    triggerRef.current = null;
    setViewerOpen(false);
    trigger?.focus({ preventScroll: true });
    if (position) window.scrollTo({ ...position, behavior: 'instant' });
  }

  function selectCertificate(index: number, direction = Math.sign(index - selected), offset = 0) {
    if (index === selected) return;
    const animate = !viewerOpen && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTurn(animate ? { previous: credential, direction, offset } : null);
    setSelected(index);
  }

  function stepCertificate(direction: number, offset = 0) {
    selectCertificate((selected + direction + visible.length) % visible.length, direction, offset);
  }

  function navigate(event: KeyboardEvent<HTMLElement>) {
    const keys: Record<string, number> = {
      ArrowLeft: (selected + visible.length - 1) % visible.length,
      ArrowRight: (selected + 1) % visible.length,
      Home: 0, End: visible.length - 1,
    };
    const next = keys[event.key];
    if (next === undefined || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    selectCertificate(next, event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : undefined);
    if (event.currentTarget === stripRef.current) {
      stripRef.current.children[next]?.querySelector('button')?.focus({ preventScroll: true });
    }
  }

  function startSwipe(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    didDrag.current = false;
    if (visible.length < 2) return;
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, start: event.timeStamp, width: event.currentTarget.clientWidth };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveSwipe(event: PointerEvent<HTMLButtonElement>) {
    const drag = gesture.current;
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    if (!didDrag.current && (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(event.clientY - drag.y))) return;
    didDrag.current = true;
    event.currentTarget.dataset.dragging = '';
    const offset = Math.tanh(dx / (drag.width * .36)) * drag.width * .28;
    event.currentTarget.style.setProperty('--drag', `${offset}px`);
  }

  function finishSwipe(event: PointerEvent<HTMLButtonElement>, cancelled: boolean) {
    const drag = gesture.current;
    if (!drag || event.pointerId !== drag.id) return;
    gesture.current = null;
    const button = event.currentTarget;
    const offset = parseFloat(button.style.getPropertyValue('--drag')) || 0;
    button.style.removeProperty('--drag');
    delete button.dataset.dragging;
    if (cancelled || !didDrag.current) return;
    const dx = event.clientX - drag.x;
    const flick = Math.abs(dx) > 20 && Math.abs(dx) / Math.max(1, event.timeStamp - drag.start) > .45;
    if (flick || Math.abs(dx) > Math.min(70, drag.width * .16)) stepCertificate(dx < 0 ? 1 : -1, offset);
  }

  return (
    <StickySection id="certifications" className="section stack-section certifications-section">
      <header className="credentials-heading" ref={revealOnEntry}>
        <span className="sec-tag">/ Certifications</span>
        <h2 className="sec-title" id="credentials-title">
          {t("Proof of")} <em>{t("practice.")}</em>
        </h2>
        <svg className="credential-sun" viewBox="415 12 383 120" aria-hidden="true">
          <image href="/assets/credential-ink.webp" width="801" height="524" />
        </svg>
      </header>

      <div className="credential-gallery">
        <div className="credential-filters" role="group" aria-label={t("Filter certificates")}>
          {categories.map(item => {
            const Icon = categoryIcons[item];
            return (
              <button key={item} type="button" aria-pressed={item === category} onClick={() => {
                if (item === category) return;
                setTurn(null);
                setCategory(item);
                setSelected(0);
              }}>
                {Icon && <Icon size={19} strokeWidth={1.6} aria-hidden="true" />}
                {t(item)} <span>{item === 'All' ? certifications.length : certifications.filter(entry => entry.category === item).length}</span>
              </button>
            );
          })}
        </div>

        <div className="credential-stage" ref={revealOnEntry}>
          <button
            className="credential-artwork" type="button"
            aria-label={t(`Enlarge ${credential.title}`, `Agrandir le certificat ${t(credential.title)}`)}
            aria-haspopup="dialog"
            style={turn ? { '--direction': turn.direction, '--release': `${turn.offset}px` } as CSSProperties : undefined}
            onPointerDown={startSwipe}
            onPointerMove={moveSwipe}
            onPointerUp={event => finishSwipe(event, false)}
            onPointerCancel={event => finishSwipe(event, true)}
            onLostPointerCapture={event => finishSwipe(event, true)}
            onKeyDown={navigate}
            onClick={event => {
              if (!didDrag.current || event.detail === 0) openCertificate(event.currentTarget);
            }}
          >
            <span className="credential-slide" key={credential.file} data-entering={turn ? '' : undefined}>
              <CertificatePrint item={credential} label={documentLabel} />
            </span>
            {turn && (
              <span className="credential-slide" key={turn.previous.file} data-leaving="" aria-hidden="true"
                onAnimationEnd={event => {
                  if (event.target === event.currentTarget) setTurn(null);
                }}>
                <CertificatePrint item={turn.previous} />
              </span>
            )}
          </button>
          <div className="credential-information">
            <div className="credential-metadata" aria-live="polite" aria-atomic="true">
              <p className="credential-category" key={credential.category}>{t(topicLabels[credential.category])}</p>
              <h3 key={credential.file}>{t(credential.title)}</h3>
              <p className="credential-issuer">{credential.issuer}</p>
              {credential.completion && (
                <dl className="credential-facts">
                  <div>
                    <CalendarDays size={19} strokeWidth={1.35} aria-hidden="true" />
                    <dt>{t("Completed")}</dt>
                    <dd><time dateTime={credential.completion.date}>{t(credential.completion.label)}</time></dd>
                  </div>
                  <div>
                    <Clock3 size={19} strokeWidth={1.35} aria-hidden="true" />
                    <dt>{t("Effort")}</dt>
                    <dd>{t(credential.completion.effort)}</dd>
                  </div>
                </dl>
              )}
              <p className="credential-description">{t(credential.description)}</p>
            </div>
            <div className="credential-controls">
              <button className="credential-full" type="button" aria-haspopup="dialog" onClick={event => openCertificate(event.currentTarget)}>
                {t("View certificate")} <ArrowUpRight size={17} aria-hidden="true" />
              </button>
              <div className="credential-traverse" role="group" aria-label={t("Browse certificates")}>
                <button type="button" disabled={visible.length === 1} aria-label={t("Previous certificate")} onClick={() => stepCertificate(-1)}><ArrowLeft size={17} aria-hidden="true" /></button>
                <span aria-live="polite"><strong>{String(selected + 1).padStart(2, '0')}</strong> / {String(visible.length).padStart(2, '0')}</span>
                <button type="button" disabled={visible.length === 1} aria-label={t("Next certificate")} onClick={() => stepCertificate(1)}><ArrowRight size={17} aria-hidden="true" /></button>
              </div>
            </div>
          </div>
          <ul className="credential-thumbnails" aria-label={t("Choose a certificate")} ref={stripRef} onKeyDown={navigate}>
            {visible.map((item, index) => (
              <li key={item.file}>
                <button type="button" aria-label={t(item.title)} title={t(item.title)} aria-pressed={index === selected}
                  tabIndex={index === selected ? 0 : -1} onClick={() => selectCertificate(index)}>
                  <img src={previewFor(item)} alt="" draggable={false} loading="lazy" decoding="async" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <a className="credentials-more" href="https://www.linkedin.com/in/zakaria-oumghar-gl" target="_blank" rel="noreferrer">
        {t("More credentials on LinkedIn")} <ArrowUpRight size={14} aria-hidden="true" />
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
        {viewerOpen && (
          <div className="credential-viewer-sheet">
            <header className="credential-viewer-header">
              <div>
                <p>{credential.issuer}</p>
                <h3 id="credential-viewer-title">{t(credential.title)}</h3>
              </div>
              <div className="credential-viewer-tools">
                <LanguageSwitch />
                <button type="button" aria-label={t("Close certificate")} onClick={() => dialogRef.current?.close()}>
                  <X size={22} aria-hidden="true" />
                </button>
              </div>
            </header>
            <div className="credential-document">
              <img src={original} alt={documentLabel} />
            </div>
            <footer className="credential-viewer-actions">
              <div className="credential-viewer-nav">
                <button type="button" disabled={visible.length === 1} aria-label={t("Previous certificate")} onClick={() => stepCertificate(-1)}>
                  <ArrowLeft size={18} aria-hidden="true" />
                </button>
                <span aria-live="polite">{selected + 1} / {visible.length}</span>
                <button type="button" disabled={visible.length === 1} aria-label={t("Next certificate")} onClick={() => stepCertificate(1)}>
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </div>
              <a href={original} target="_blank" rel="noreferrer">
                {t("View original")} <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </footer>
          </div>
        )}
      </dialog>
    </StickySection>
  );
}
