import { BookOpen, Eye, Flame, Lock, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../i18n.jsx';

export default function About() {
  const { t } = useLanguage();
  return (
    <main className="section-shell page-pad about-page">
      <div className="page-heading reveal">
        <p className="eyebrow"><Flame size={16} /> {t('aboutEyebrow', 'About VERIFAI')}</p>
        <h1>{t('aboutTitleA', 'A transparent AI truth engine for the')} <span>{t('aboutTitleB', 'viral internet.')}</span></h1>
        <p>{t('aboutLead', 'VERIFAI is built to help users slow down, inspect evidence, and avoid sharing misleading multimodal content.')}</p>
      </div>

      <section className="about-grid about-grid-balanced reveal">
        <article className="glass"><ShieldCheck /><h3>{t('mission', 'Mission')}</h3><p>{t('missionText', 'Fight misinformation with explainable multimodal analysis that combines text, images, sources, and risk signals.')}</p></article>
        <article className="glass"><BookOpen /><h3>{t('researchFoundation', 'Research Foundation')}</h3><p>{t('researchText', 'The architecture supports BERT-style embeddings, OCR, ResNet visual features, fact-check lookup, source scoring, and verdict synthesis.')}</p></article>
        <article className="glass"><Lock /><h3>{t('responsibleLimits', 'Responsible Limits')}</h3><p>{t('responsibleText', 'VERIFAI never claims absolute truth when evidence is weak. It returns UNVERIFIED or NEEDS MORE EVIDENCE when confidence is low.')}</p></article>
        <article className="glass"><Eye /><h3>{t('humanOversight', 'Human Oversight')}</h3><p>{t('humanText', 'The final decision remains with the user. VERIFAI supports evidence review, source checking, and responsible sharing.')}</p></article>
      </section>

      <section className="transparency-card glass reveal">
        <h2>{t('ethicalGuidelines', 'Ethical Guidelines')}</h2>
        <p>{t('ethicalText', 'Results are designed as decision support, not legal or journalistic final judgment. Users should check cited sources, avoid sharing high-risk content, and treat sensitive claims carefully.')}</p>
      </section>
    </main>
  );
}
