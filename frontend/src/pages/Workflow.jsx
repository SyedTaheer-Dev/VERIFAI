import { Brain, Eye, FileInput, Flag, Microscope, Search, ShieldCheck } from 'lucide-react';
import VerdictBadge from '../components/VerdictBadge.jsx';
import { useLanguage } from '../i18n.jsx';

export default function Workflow() {
  const { t } = useLanguage();

  const steps = [
    [FileInput, t('workflowStep1', 'Input Collection'), t('workflowStep1Text', 'Text, screenshot, image, social post, URL, or video caption is collected with context.')],
    [Eye, t('workflowStep2', 'OCR + Claim Extraction'), t('workflowStep2Text', 'Visible text, named entities, dates, people, places, and the core factual claim are extracted.')],
    [Flag, t('workflowStep3', 'Pattern Detection'), t('workflowStep3Text', 'Urgency language, forwarded-message patterns, missing sources, and emotional manipulation are flagged.')],
    [Search, t('workflowStep4', 'Source Research'), t('workflowStep4Text', 'Fact-check APIs and trusted source lookups are used where configured.')],
    [Microscope, t('workflowStep5', 'Credibility Scoring'), t('workflowStep5Text', 'Text, image, source, and cross-modal consistency scores are synthesized.')],
    [ShieldCheck, t('workflowStep6', 'Verdict + Explanation'), t('workflowStep6Text', 'The final verdict is generated with evidence highlights and a recommended action.')]
  ];

  const verdicts = [
    ['VERIFIED TRUE', t('verifiedTrueCopy', 'Strong source support or fact-check confirmation was found.')],
    ['LIKELY TRUE', t('likelyTrueCopy', 'Signals are mostly credible but not absolute.')],
    ['MISLEADING', t('misleadingCopy', 'The claim may contain partial truth but framing or context is problematic.')],
    [t('missingContext', 'MISSING CONTEXT'), t('missingContextCopy', 'Important context is absent or incomplete.')],
    [t('alteredMedia', 'ALTERED MEDIA'), t('alteredMediaCopy', 'Visual/textual media signals suggest modification or mismatch.')],
    ['LIKELY FAKE', t('likelyFakeCopy', 'High-risk patterns or contradicting evidence were found.')],
    ['UNVERIFIED', t('unverifiedCopy', 'Evidence is inconclusive.')],
    ['NEEDS MORE EVIDENCE', t('needsEvidenceCopy', 'The input is too weak or source data is insufficient.')]
  ];
  return (
    <main className="section-shell page-pad workflow-page">

      <div className="page-heading reveal">
        <p className="eyebrow"><Brain size={16} /> {t('howItWorks', 'How it works')}</p>
        <h1>{t('workflowHeading', 'Transparent verification from input to evidence.')}</h1>
        <p>{t('workflowLead', 'VERIFAI is designed to avoid blind fake/real guessing. Weak evidence results in UNVERIFIED or NEEDS MORE EVIDENCE.')}</p>
      </div>

      <section className="timeline reveal">
        {steps.map(([Icon, title, text], index) => (
          <article key={title} className="timeline-item glass">
            <span>{index + 1}</span>
            <Icon />
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </article>
        ))}
      </section>

      <section className="verdict-library reveal">
        <h2>{t('verdictTypes', 'Verdict Types Explained')}</h2>
        <div className="verdict-grid">
          {verdicts.map(([v, copy]) => (
            <div className="glass verdict-info" key={v}>
              <VerdictBadge verdict={v} />
              <p>{copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="transparency-card glass reveal">
        <h2>{t('whatNotDo', 'What VERIFAI does not do')}</h2>
        <p>
          {t('whatNotDoText', 'It does not claim 100% certainty, does not replace human judgment, and does not verify private personal claims. It provides evidence-aware guidance and clearly marks uncertain cases.')}
        </p>
      </section>

    </main>
  );
}
