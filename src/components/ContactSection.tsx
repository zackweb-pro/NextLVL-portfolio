import { revealOnEntry } from './revealOnEntry';
import { useEffect, useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, Download, Mail, Scissors } from 'lucide-react';
import { FaGithub, FaLinkedinIn } from 'react-icons/fa';
import { useLanguage } from '../language';
import StickySection from './StickySection';
import '../styles/ContactSection.css';

const email = 'zakaria.oumghar.gl@gmail.com';

export default function ContactSection() {
  const { t } = useLanguage();
  const [copyState, setCopyState] = useState<'ready' | 'copied' | 'manual'>('ready');

  useEffect(() => {
    // The opening animation mounts the page after the browser resolves its fragment.
    if (window.location.hash === '#contact') {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'instant' });
    }
  }, []);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopyState('copied');
    } catch {
      setCopyState('manual');
    }
  }

  return (
    <StickySection id="contact" className="contact-desk">
      <div className="contact-spread">
        <div className="contact-invite" ref={revealOnEntry}>
          <p className="contact-kicker">/ {t('Contact')}</p>
          <h2 className="contact-headline">
            <span>{t('Let’s build', 'Créons')}</span>{' '}
            <em>{t('something', 'la suite')}</em>{' '}
            <strong>{t('together.', 'ensemble.')}</strong>
          </h2>
          <p className="contact-intro">{t('Open to contracts, freelance projects, and wonderfully weird ideas. Tell me yours.', 'Une mission, un projet freelance, une idée un peu folle ? Racontez-moi.')}</p>
          <div className="contact-actions">
            <a className="contact-send" href={`mailto:${email}`}><Mail size={17} />{t('Say hello', 'Écrivez-moi')}<ArrowUpRight size={16} /></a>
            <a className="contact-resume" download href={t('/assets/resumes/ENG_RESUME_ZAKARIA_OUMGHAR_PROFESSIONAL.pdf', '/assets/resumes/FR_CV_ZAKARIA_OUMGHAR_PROFESSIONAL.pdf')}><Download size={15} />{t('Download CV', 'Mon CV')}</a>
          </div>
          <div className="contact-profiles">
            <a href="https://github.com/zackweb-pro" target="_blank" rel="noreferrer"><FaGithub />GitHub</a>
            <a href="https://www.linkedin.com/in/zakaria-oumghar-gl" target="_blank" rel="noreferrer"><FaLinkedinIn />LinkedIn</a>
          </div>
        </div>
        <div className="contact-portrait" aria-hidden="true" ref={revealOnEntry}>
          <i className="contact-orbit" />
          <img src="/assets/contact-desk.webp" width="1254" height="1254" alt="" loading="lazy" decoding="async" />
        </div>
        <aside className="contact-memo" ref={revealOnEntry}>
          <div className="contact-sheet">
            <i className="contact-clip" aria-hidden="true" />
            <div className="contact-note-body">
              <h3>{t('Why hire me?', 'Pourquoi moi ?')}</h3>
              <ul>
                <li>{t('You need an engineer.', 'Il vous faut un ingénieur.')}</li>
                <li>{t('I need money.', 'J’ai besoin d’argent.')}</li>
                <li>{t('I fix problems. Occasionally ones I created.', 'Je règle les problèmes. Parfois même ceux que j’ai créés.')}</li>
                <li>{t('My overthinking is finally a business asset.', 'À force de trop réfléchir, j’ai fini par en faire une compétence facturable.')}</li>
              </ul>
              <p className="contact-ps"><em>{t('Sounds like a mutually beneficial arrangement.', 'On dirait que ça nous arrange tous les deux.')}</em></p>
            </div>
            <div className="contact-tear" data-copied={copyState === 'copied'}>
              <button type="button" onClick={copyEmail}>
                {copyState === 'copied' ? <Check size={16} /> : <Scissors size={16} />}
                <span aria-live="polite">{copyState === 'copied' ? t('Email copied!', 'Adresse copiée !') : t('Copy my email', 'Copier mon e-mail')}</span>
              </button>
              <span className="contact-address">{email}</span>
              {copyState === 'manual' && <small role="status">{t('Select the address above to copy it.', 'Sélectionnez l’adresse pour la copier.')}</small>}
            </div>
          </div>
        </aside>
      </div>
      <footer className="contact-colophon">
        <span className="contact-signature">Zakaria Oumghar</span>
        <span className="contact-location">{t('Software engineer · Morocco', 'Ingénieur logiciel · Maroc')}</span>
        <a href="#home">{t('Back to top', 'Haut de page')}<ArrowUp size={14} /></a>
      </footer>
    </StickySection>
  );
}
