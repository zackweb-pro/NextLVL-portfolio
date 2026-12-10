import { useLanguage } from '../language';
import { FileText, Mail } from 'lucide-react';
import StickySection from './StickySection';

export default function ContactSection() {
  const { t } = useLanguage();
  return (
    <StickySection id="contact" className="section stack-section contact-sec">
      <div className="sec-head" style={{ textAlign: 'center' }}>
        <span className="sec-tag" style={{ justifyContent: 'center' }}>/ Contact</span>
        <h2 className="sec-title">{t("Let's build something")}<br /><em>{t("remarkable")}</em> {t("together.")}</h2>
        <p className="contact-sub">{t("Actively looking for work contracts and freelancing.")}<br />{t("I reply within 24 hours.")}</p>
      </div>
      <div className="contact-ctas">
        <a href="mailto:zakaria.oumghar.gl@gmail.com" className="cc-primary"><Mail size={18} /> zakaria.oumghar.gl@gmail.com</a>
        <a href={t('/assets/resumes/ENG_RESUME_ZAKARIA_OUMGHAR_PROFESSIONAL.pdf', '/assets/resumes/FR_CV_ZAKARIA_OUMGHAR_PROFESSIONAL.pdf')} download className="cc-secondary"><FileText size={16} /> {t("Download CV")}</a>
      </div>
      <div className="contact-links"><a href="https://github.com/zackweb-pro" target="_blank" rel="noreferrer" className="cl-link">GitHub ↗</a><a href="https://www.linkedin.com/in/zakaria-oumghar-gl" target="_blank" rel="noreferrer" className="cl-link">LinkedIn ↗</a></div>
    </StickySection>
  );
}
