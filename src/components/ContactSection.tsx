import { revealOnEntry } from './revealOnEntry';
import { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, Download, Mail, Copy } from 'lucide-react';
import { FaGithub, FaLinkedinIn } from 'react-icons/fa';
import { useLanguage } from '../language';
import ContactStation from './ContactStation';
import StickySection from './StickySection';
import '../styles/ContactSection.css';

const email = 'zakaria.oumghar.gl@gmail.com';

export default function ContactSection() {
  const { t } = useLanguage();
  const link = useRef<HTMLAnchorElement>(null);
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
            <button type="button" onClick={() => link.current?.click()}><Download size={15} />{t('Save card', 'Ma carte')}</button>
          </div>
          <button type="button" className="contact-copy" onClick={copyEmail}>
            {copyState === 'copied' ? <Check size={14} /> : <Copy size={14} />}
            <span aria-live="polite">{copyState === 'copied' ? t('Email copied!', 'Adresse copiée !') : email}</span>
          </button>
          {copyState === 'manual' && <small role="status">{t('Select the address above to copy it.', 'Sélectionnez l’adresse pour la copier.')}</small>}
          <div className="contact-profiles">
            <a href="https://github.com/zackweb-pro" target="_blank" rel="noreferrer"><FaGithub />GitHub</a>
            <a href="https://www.linkedin.com/in/zakaria-oumghar-gl" target="_blank" rel="noreferrer"><FaLinkedinIn />LinkedIn</a>
          </div>
        </div>
        <ContactStation email={email} link={link} />
      </div>
      <footer className="contact-colophon">
        <span className="contact-signature">Zakaria Oumghar</span>
        <span className="contact-location">{t('Software engineer · Morocco', 'Ingénieur logiciel · Maroc')}</span>
        <a href="#home">{t('Back to top', 'Haut de page')}<ArrowUp size={14} /></a>
      </footer>
    </StickySection>
  );
}
