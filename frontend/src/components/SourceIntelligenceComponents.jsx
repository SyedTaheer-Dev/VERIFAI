import { AlertTriangle, CheckCircle2, ExternalLink, Globe2, Info, Lock, Search, ShieldCheck, ShieldQuestion, XCircle } from 'lucide-react';

const toneForTrust = trust => {
  const value = String(trust || '').toUpperCase();
  if (value.includes('HIGH') || value.includes('TRUSTED')) return 'good';
  if (value.includes('MODERATE') || value.includes('QUESTIONABLE')) return 'warn';
  if (value.includes('LOW') || value.includes('RISK')) return 'bad';
  return 'neutral';
};

export function DomainTrustScoreCard({ report }) {
  const score = report?.domain_trust_score ?? report?.website_trust_report?.domain_trust_score ?? 0;
  const trust = report?.trust_level || report?.website_trust_report?.trust_level || 'UNKNOWN';
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.max(0, Math.min(100, score)) / 100) * circumference;
  return (
    <article className="source-intel-card trust-score-card">
      <div className="trust-ring-wrap">
        <svg className="trust-ring" viewBox="0 0 120 120" role="img" aria-label={`Website trust score ${score}`}>
          <circle cx="60" cy="60" r={radius} className="ring-track" />
          <circle cx="60" cy="60" r={radius} className="ring-fill" strokeDasharray={circumference} strokeDashoffset={offset} />
        </svg>
        <div className="trust-ring-label"><strong>{score}</strong><span>/100</span></div>
      </div>
      <div>
        <p className="eyebrow small"><Globe2 size={14} /> Website Trust Score</p>
        <h3>{report?.domain || 'No domain'}</h3>
        <span className={`trust-pill ${toneForTrust(trust)}`}>{trust.replaceAll('_', ' ')}</span>
        <p>{report?.website_trust_report?.trust_explanation || report?.short_summary || 'Source trust report will appear here after analysis.'}</p>
      </div>
    </article>
  );
}

export function WebsiteTrustBadge({ report }) {
  const trust = report?.trust_level || report?.website_trust_report?.trust_level || 'UNKNOWN';
  const tone = toneForTrust(trust);
  const Icon = tone === 'good' ? ShieldCheck : tone === 'bad' ? XCircle : ShieldQuestion;
  return (
    <article className={`source-intel-card website-trust-badge ${tone}`}>
      <Icon size={38} />
      <div>
        <span>{report?.verdict || 'SOURCE INTELLIGENCE'}</span>
        <h3>{trust.replaceAll('_', ' ')}</h3>
        <p>{report?.recommended_action || 'Add a source URL to calculate source credibility.'}</p>
      </div>
    </article>
  );
}

export function MisinformationRiskFlags({ flags = [] }) {
  return (
    <div className="risk-flag-box">
      <h3><AlertTriangle size={18} /> Misinformation Risk Flags</h3>
      {flags.length ? <div className="risk-flag-list">{flags.map(flag => <div key={flag.id || flag.label} className={`risk-flag ${flag.severity || 'low'}`}><b>{flag.label || flag.id}</b><span>{flag.explanation || 'Risk signal detected.'}</span></div>)}</div> : <p className="good-note"><CheckCircle2 size={16} /> No major source-level risk flags detected.</p>}
    </div>
  );
}

export function SourceCredibilityMeter({ score = 0, trustLevel = 'UNKNOWN' }) {
  return <div className="cred-meter"><div className="cred-meter-head"><b>Source Credibility</b><span>{score}/100 · {trustLevel.replaceAll('_', ' ')}</span></div><div className="cred-track"><span style={{ width: `${Math.max(0, Math.min(100, score))}%` }} /></div><div className="cred-ticks"><small>High Risk</small><small>Questionable</small><small>Trusted</small></div></div>;
}

export function SourceCard({ source }) {
  const href = source?.url || '#';
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="source-card intel-source-card">
      <span><b>{source?.title || source?.source_name || source?.domain || 'Source'}</b><small>{source?.domain || 'unknown'} · {source?.match_type || 'CONTEXT'} · score {source?.credibility_score || source?.credibility || 'N/A'}</small>{source?.short_summary || source?.snippet ? <em>{source.short_summary || source.snippet}</em> : null}</span>
      <ExternalLink size={16} />
    </a>
  );
}

export function SourceComparisonTable({ comparison = {} }) {
  const groups = [
    ['Supporting', comparison.supporting_sources || []],
    ['Contradicting', comparison.contradicting_sources || []],
    ['Neutral / Context', comparison.neutral_sources || []],
  ];
  return <div className="comparison-grid">{groups.map(([label, items]) => <div key={label} className="comparison-column"><h4>{label}<span>{items.length}</span></h4>{items.length ? items.slice(0, 4).map((item, index) => <SourceCard key={`${label}-${index}`} source={item} />) : <p className="muted">No {label.toLowerCase()} sources returned.</p>}</div>)}</div>;
}

export function WhyThisResultPanel({ why = {} }) {
  const blocks = [
    ['Evidence Found', why.evidence_found],
    ['Evidence Missing', why.evidence_missing],
    ['Supporting Reasoning', why.supporting_reasoning],
    ['Contradicting Reasoning', why.contradicting_reasoning],
    ['Source Rating Reasoning', why.source_rating_reasoning],
    ['Verdict Reasoning', why.verdict_reasoning],
  ];
  return <div className="why-result-panel">{blocks.map(([title, value]) => <details key={title} open={title === 'Verdict Reasoning'}><summary>{title}</summary>{Array.isArray(value) ? <ul>{value.map((item, i) => <li key={i}>{item}</li>)}</ul> : <p>{value || 'No detail returned for this section.'}</p>}</details>)}</div>;
}

export function EvidenceTabs({ report }) {
  const flags = report?.risk_flags || [];
  const refs = report?.trusted_references || [];
  return (
    <div className="evidence-tabs-panel">
      <section><h3><Info size={18} /> Verdict</h3><p>{report?.short_summary || 'Run Source Intelligence to get a verdict.'}</p><SourceCredibilityMeter score={report?.domain_trust_score || 0} trustLevel={report?.trust_level || 'UNKNOWN'} /></section>
      <section><h3><Search size={18} /> Evidence</h3><p>Evidence strength: <b>{report?.evidence_summary?.evidence_strength || 'N/A'}</b></p><div className="timeline-mini">{(report?.evidence_summary?.evidence_timeline || []).map((item, index) => <p key={index}><span>{index + 1}</span><b>{item.step}</b>{item.detail}</p>)}</div></section>
      <section><h3><Globe2 size={18} /> Sources</h3>{refs.length ? refs.map((item, index) => <SourceCard key={index} source={item} />) : <p className="muted">No trusted reference cards returned.</p>}</section>
      <section><h3><Lock size={18} /> Website Trust</h3><DomainTrustScoreCard report={report} /><MisinformationRiskFlags flags={flags} /></section>
      <section><h3><ShieldCheck size={18} /> Why This Result?</h3><WhyThisResultPanel why={report?.why_this_result || {}} /></section>
    </div>
  );
}
