import { ArrowRight, Keyboard, ScanSearch, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useEffect, useState } from 'react';

const steps = [
  { icon: Sparkles, title: 'Paste or upload content', text: 'Start with a headline, caption, article snippet, screenshot, or image URL.' },
  { icon: ScanSearch, title: 'Run multimodal analysis', text: 'VERIFAI checks language, image context, and text-image consistency together.' },
  { icon: ShieldCheck, title: 'Read the verdict', text: 'Get REAL, SUSPICIOUS, or FAKE with confidence scores and explainable risk flags.' },
  { icon: Keyboard, title: 'Use shortcuts', text: 'Ctrl+Enter runs analysis. Ctrl+K focuses search on Insights. Escape closes modals.' }
];

export default function OnboardingOverlay() {
  const [visible, setVisible] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const dismissed = localStorage.getItem('verifai_onboarding_done');
    if (!dismissed) setVisible(true);
    const onKey = event => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const close = () => {
    localStorage.setItem('verifai_onboarding_done', 'true');
    setVisible(false);
  };

  if (!visible) return null;
  const step = steps[index];
  const Icon = step.icon;

  return (
    <div className="onboarding" role="dialog" aria-modal="true" aria-label="VERIFAI guided tour">
      <div className="onboarding-card">
        <button className="close-tour" onClick={close} aria-label="Close tour"><X size={18} /></button>
        <div className="tour-icon"><Icon size={28} /></div>
        <p className="eyebrow">Guided Tour {index + 1}/{steps.length}</p>
        <h2>{step.title}</h2>
        <p>{step.text}</p>
        <div className="tour-dots">
          {steps.map((_, dotIndex) => <span key={dotIndex} className={dotIndex === index ? 'active' : ''} />)}
        </div>
        <div className="tour-actions">
          <button className="button ghost" onClick={close}>Skip</button>
          <button className="button primary" onClick={() => index === steps.length - 1 ? close() : setIndex(index + 1)}>
            {index === steps.length - 1 ? 'Start Exploring' : 'Next'} <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}
