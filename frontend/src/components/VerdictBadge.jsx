import { AlertTriangle, CheckCircle2, HelpCircle, Info, Search, ShieldCheck, ShieldX, Wand2 } from 'lucide-react';

const config = {
  'VERIFIED TRUE': { icon: ShieldCheck, tone: 'real' },
  'LIKELY TRUE': { icon: CheckCircle2, tone: 'real' },
  REAL: { icon: ShieldCheck, tone: 'real', label: 'REAL' },
  MISLEADING: { icon: AlertTriangle, tone: 'warning' },
  SUSPICIOUS: { icon: AlertTriangle, tone: 'warning', label: 'MISLEADING' },
  'MISSING CONTEXT': { icon: Info, tone: 'context' },
  'ALTERED MEDIA': { icon: Wand2, tone: 'altered' },
  'LIKELY FAKE': { icon: ShieldX, tone: 'fake' },
  FAKE: { icon: ShieldX, tone: 'fake', label: 'FAKE' },
  UNVERIFIED: { icon: HelpCircle, tone: 'neutral' },
  'NEEDS MORE EVIDENCE': { icon: Search, tone: 'evidence' }
};

export default function VerdictBadge({ verdict = 'UNVERIFIED', large = false }) {
  const normalized = String(verdict).toUpperCase();
  const item = config[normalized] || config.UNVERIFIED;
  const Icon = item.icon;
  return (
    <span className={`verdict-badge ${item.tone} ${large ? 'large' : ''}`}>
      <Icon size={large ? 24 : 16} /> {item.label || normalized}
    </span>
  );
}
