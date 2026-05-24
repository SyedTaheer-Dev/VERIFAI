import { useState } from 'react';
import {
  ArrowRight, BadgeCheck, Brain, CheckCircle2, Flame, Globe2,
  Image, Newspaper, PlayCircle, ShieldCheck, Sparkles, Zap
} from 'lucide-react';
import FireParticles from '../components/FireParticles.jsx';
import ConfidenceRing from '../components/ConfidenceRing.jsx';
import ScoreBar from '../components/ScoreBar.jsx';
import VerdictBadge from '../components/VerdictBadge.jsx';
import { useLanguage } from '../i18n.jsx';

export default function Home({ setCurrentPage }) {
  const { t } = useLanguage();
  const [featureIndex,  setFeatureIndex]  = useState(0);
  const [workflowIndex, setWorkflowIndex] = useState(0);
  const [contentIndex,  setContentIndex]  = useState(0);
  const [sourceIndex,   setSourceIndex]   = useState(0);


  const workflow = [
    [t('workflowStep1', 'Input Collection'), t('workflowStep1Label', 'Text / Image / URL / Social Post'), t('workflowStep1Text', 'Paste a claim, caption, screenshot, image URL, or video caption. The system keeps weak inputs marked as needing evidence.')],
    [t('workflowStep2', 'OCR + Claim Extraction'), t('workflowStep2Label', 'OCR + claim + entities'), t('workflowStep2Text', 'Screenshot text, named entities, dates, places, and the main factual claim are extracted for analysis.')],
    [t('workflowStep3', 'Pattern Detection'), t('workflowStep3Label', 'Hoax pattern checks'), t('workflowStep3Text', 'Urgency language, forwarded-message patterns, missing sources, and emotional manipulation are flagged.')],
    [t('workflowStep4', 'Source Research'), t('workflowStep4Label', 'Fact checks + trusted sources'), t('workflowStep4Text', 'Fact-check APIs and trusted source lookups are used where configured.')],
    [t('workflowStep5', 'Credibility Scoring'), t('workflowStep5Label', 'Cross-modal + source credibility'), t('workflowStep5Text', 'Text, image, source, and cross-modal consistency scores are synthesized.')],
    [t('workflowStep6', 'Verdict + Explanation'), t('workflowStep6Label', 'Clear result + explanation'), t('workflowStep6Text', 'The final verdict is generated with evidence highlights and a recommended action.')]
  ];

  const contentTypes = [
    [t('contentType1', 'Instagram Posts'), t('contentType1Text', 'Upload a screenshot and paste the caption or reel claim. Direct scraping is avoided; the uploaded evidence is analyzed.')],
    [t('contentType2', 'Facebook Content'), t('contentType2Text', 'Paste post text, add a screenshot, and provide the public source URL if available.')],
    [t('contentType3', 'Screenshots'), t('contentType3Text', 'OCR extracts visible text and checks whether the image text matches the typed claim.')],
    [t('contentType4', 'News Headlines'), t('contentType4Text', 'Checks sensational wording, source availability, and trusted-source support.')],
    [t('contentType5', 'Video Captions'), t('contentType5Text', 'Paste caption or transcript excerpts so claims can be extracted and researched.')],
    [t('contentType6', 'Article Claims'), t('contentType6Text', 'Paste the central claim and source link to score credibility and evidence.')],
    [t('contentType7', 'Political Statements'), t('contentType7Text', 'Flags missing context, quote mismatch, old-media reuse, and unsupported viral framing.')],
    [t('contentType8', 'Health Rumors'), t('contentType8Text', 'Treats medical/health claims carefully and favors verified institutions or fact-check sources.')],
    [t('contentType9', 'Finance Scams'), t('contentType9Text', 'Detects urgency, suspicious links, anonymous bank-employee claims, and panic sharing.')],
    [t('contentType10', 'WhatsApp Forwards'), t('contentType10Text', 'Flags forwarded-message patterns, fear language, and no-source viral hoax cues.')]
  ];

  const sources = [
    [t('googleFactCheck', 'Google Fact Check API'), t('googleFactCheckText', 'Matches known fact-check reviews when your API key is configured.')],
    [t('reutersFactCheck', 'Reuters Fact Check'), t('reutersFactCheckText', 'High-credibility source used for cross-checking public claims.')],
    [t('apNews', 'AP News'), t('apNewsText', 'Trusted reporting source for claim support or contradiction.')],
    [t('bbcVerify', 'BBC Verify'), t('bbcVerifyText', 'Useful for multimedia and context-heavy public claims.')],
    [t('politiFact', 'PolitiFact'), t('politiFactText', 'Fact-check reference for political and public statements.')],
    [t('snopes', 'Snopes'), t('snopesText', 'Fact-check reference for viral rumors and internet hoaxes.')],
    [t('whoGovt', 'WHO / Govt Sources'), t('whoGovtText', 'Official references for health, public policy, and government advisories.')]
  ];

  const stats = [
    ['2.4M+', t('contentAnalyzed', 'Content Analyzed')],
    ['98.6%', t('detectionAccuracy', 'Detection Accuracy')],
    ['1.2M+', t('trustedSources', 'Trusted Sources')],
    ['150+',  t('countriesProtected', 'Countries Protected')]
  ];

  const features = [
    [Flame,       t('feature1Title', 'Multimodal Analysis'),       t('feature1Text', 'Analyze text, screenshots, images, and their combination for deeper truth.'),               t('feature1Long', 'Combines user claim text, screenshot OCR, image signals, and source evidence so a viral post is judged with context instead of one blind score.')],
    [Brain,       t('feature2Title', 'AI-Powered Verification'),   t('feature2Text', 'Advanced AI models with real-time fact-checking and source validation.'),                   t('feature2Long', 'Runs claim extraction, hoax-pattern detection, semantic scoring, optional Google Fact Check lookup, and trusted source scoring before synthesis.')],
    [ShieldCheck, t('feature3Title', 'Transparent & Explainable'), t('feature3Text', 'Clear explanations, evidence links, and confidence scoring you can trust.'),               t('feature3Long', 'Every result shows why the verdict was selected, what risk flags appeared, and whether the evidence was strong or still missing.')],
    [Zap,         t('feature4Title', 'Fast & Secure'),             t('feature4Text', 'Instant results with privacy-first, enterprise-grade handling.'),                          t('feature4Long', 'Designed for quick local testing with clear API boundaries, safe file validation, and MongoDB-backed history when configured.')]
  ];

  const SelectedFeatureIcon = features[featureIndex][0];

  return (
    <main className="home-page fire-home">
      <section className="fire-hero section-shell">
        <FireParticles />
        <div className="hero-glow" />

        <div className="hero-copy reveal">
          <p className="eyebrow"><Sparkles size={16} /> {t('heroEyebrow', 'AI TRUTH ENGINE')}</p>
          <h1>{t('heroTitleA', 'Burn Through')} <span>{t('heroTitleB', 'Misinformation')}</span></h1>
          <p className="hero-lead">{t('heroLead', 'AI-powered multimodal verification for text, screenshots, images, captions, URLs, and viral social content.')}</p>
          <div className="hero-actions">
            <button className="button primary" onClick={() => setCurrentPage('analyze')}>
              <Flame size={18} /> {t('analyzeNow', 'Analyze Now')} <ArrowRight size={18} />
            </button>
            <button className="button ghost" onClick={() => setCurrentPage('workflow')}>
              <PlayCircle size={18} /> {t('seeHowItWorks', 'See How It Works')}
            </button>
          </div>
        </div>

        <div className="dashboard-preview glass reveal delay-1">
          <div className="preview-input">
            <div className="mode-tabs">
              <span className="active">T {t('tabText', 'Text')}</span>
              <span>{t('tabImage', 'Image')}</span>
              <span>{t('tabMultimodal', 'Multimodal')}</span>
            </div>
            <label>{t('enterText', 'ENTER TEXT TO ANALYZE')}</label>
            <div className="mock-textarea">{t('pasteClaim', 'Paste claim, headline, caption, or any content you want to verify...')}</div>
            <div className="mock-upload">
              <Image size={28} />
              <b>{t('dragDrop', 'Drag & drop image here')}</b>
              <small>{t('fileLimit', 'PNG, JPG, WebP up to 10MB')}</small>
            </div>
            <div className="chip-group compact">
              <span className="chip active">{t('news', 'News')}</span>
              <span className="chip">{t('socialMedia', 'Social Media')}</span>
              <span className="chip">{t('screenshot', 'Screenshot')}</span>
            </div>
            <button className="button primary full"><Flame size={18} /> {t('analyzeContent', 'Analyze Content')}</button>
          </div>

          <div className="preview-result">
            <div className="verdict-row">
              <VerdictBadge verdict={t('verifiedTrue', 'VERIFIED TRUE')} large />
              <ConfidenceRing value={94} />
            </div>
            <ScoreBar label={t('textCredibility', 'Text Credibility')}   value={83} />
            <ScoreBar label={t('imageCredibility', 'Image Credibility')}  value={78} />
            <ScoreBar label={t('crossModalConsistency', 'Cross-Modal Consistency')}  value={91} />
            <div className="explanation-card compact">
              <b>{t('explanation', 'EXPLANATION')}</b>
              <p>{t('previewExplanation', 'The content aligns with multiple high-credibility sources. The language is neutral and the image shows no obvious manipulation signals.')}</p>
            </div>
          </div>

          <aside className="preview-evidence">
            <h4>{t('evidenceHighlights', 'Evidence Highlights')}</h4>
            <p><Globe2 size={18} /><b>{t('reliableSources', '12 Reliable Sources')}</b><span>{t('sourceMatches', 'Top news and domain matches found')}</span></p>
            <p><ShieldCheck size={18} /><b>{t('imageAuthentic', 'Image Authentic')}</b><span>{t('noManipulation', 'No manipulation detected')}</span></p>
            <p><CheckCircle2 size={18} /><b>{t('claimsMatch', 'Claims Match')}</b><span>{t('trustedConsistency', 'Consistent across trusted sources')}</span></p>
          </aside>
        </div>
      </section>

      <section className="stats-strip section-shell reveal">
        {stats.map(([value, label]) => <div key={label}><b>{value}</b><span>{label}</span></div>)}
      </section>

      <section className="feature-grid section-shell reveal">
        {features.map(([Icon, title, text], index) => (
          <button type="button" className={featureIndex === index ? 'feature-card is-active' : 'feature-card'} key={title} onClick={() => setFeatureIndex(index)}>
            <Icon /><h3>{title}</h3><p>{text}</p>
          </button>
        ))}
      </section>

      <section className="interactive-info-panel glass section-shell reveal">
        <SelectedFeatureIcon />
        <div><p className="eyebrow">{t('selectedCapability', 'Selected capability')}</p><h3>{features[featureIndex][1]}</h3><p>{features[featureIndex][3]}</p></div>
      </section>

      <section className="evidence-workflow section-shell reveal">
        <div className="section-heading"><p className="eyebrow">{t('evidenceFirst', 'Evidence first')}</p><h2>{t('evidenceHeading', 'Evidence-Based Verdicts, Not Guesses')}</h2><p>{t('evidenceSub', 'Click each stage to see what happens during the verification flow.')}</p></div>
        <div className="workflow-line">
          {workflow.map(([step, label], index) => <button type="button" className={workflowIndex === index ? 'workflow-step is-active' : 'workflow-step'} key={step} onClick={() => setWorkflowIndex(index)}><b>{index + 1}</b><strong>{step}</strong><span>{label}</span></button>)}
        </div>
        <div className="section-detail-card glass"><BadgeCheck /><div><h3>{workflow[workflowIndex][0]} stage</h3><p>{workflow[workflowIndex][2]}</p></div></div>
      </section>

      <section className="supported-grid section-shell reveal">
        <div className="section-heading"><p className="eyebrow"><Newspaper size={16} /> {t('supportedInputs', 'Supported Inputs')}</p><h2>{t('whatAnalyze', 'What can VERIFAI analyze?')}</h2><p>{t('inputTypeHelp', 'Click an input type to see the exact information VERIFAI expects.')}</p></div>
        <div className="type-grid">{contentTypes.map(([item], index) => <button type="button" className={contentIndex === index ? 'active' : ''} key={item} onClick={() => setContentIndex(index)}>{item}</button>)}</div>
        <div className="section-detail-card glass"><div><h3>{contentTypes[contentIndex][0]}</h3><p>{contentTypes[contentIndex][1]}</p></div></div>
      </section>

      <section className="trusted-sources section-shell reveal">
        <div className="section-heading"><p className="eyebrow">{t('trustedNetwork', 'Trusted network')}</p><h2>{t('verifiedAgainst', 'Verified Against Trusted Sources')}</h2><p>{t('sourceHelp', 'Click a source to understand how it is used in the evidence panel.')}</p></div>
        <div className="source-strip">{sources.map(([item], index) => <button type="button" className={sourceIndex === index ? 'active' : ''} key={item} onClick={() => setSourceIndex(index)}>{item}</button>)}</div>
        <div className="section-detail-card glass"><div><h3>{sources[sourceIndex][0]}</h3><p>{sources[sourceIndex][1]}</p></div></div>
      </section>

      <section className="cta-banner section-shell reveal">
        <div><h2>{t('readyFight', 'Ready to fight misinformation?')}</h2><p>{t('readySub', 'Start verifying content in seconds. No signup required for local testing.')}</p></div>
        <button className="button primary" onClick={() => setCurrentPage('analyze')}><Flame size={18} /> {t('startFree', 'Start Analyzing Free')}</button>
      </section>
    </main>
  );
}
