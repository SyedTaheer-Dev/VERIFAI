import { Globe2, Loader2, RotateCcw, Search, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { checkSource } from '../lib/api.js';
import { useLanguage } from '../i18n.jsx';
import {
  DomainTrustScoreCard,
  EvidenceTabs,
  SourceComparisonTable,
  WebsiteTrustBadge
} from '../components/SourceIntelligenceComponents.jsx';

const categories = ['News', 'Social Media', 'Health', 'Political', 'Finance', 'General'];

const samples = [
  { label: 'Reuters',      url: 'https://www.reuters.com/world/',                           claimText: 'Reuters article source check' },
  { label: 'PIB',          url: 'https://pib.gov.in/',                                      claimText: 'Official government clarification source check' },
  { label: 'Unknown blog', url: 'https://randomnewsblog123.blogspot.com/viral-claim',       claimText: 'Breaking share immediately before midnight forwarded message' },
  { label: 'Social post',  url: 'https://x.com/someaccount/status/123456',                 claimText: 'Viral social media claim' },
];

export default function SourceIntelligence() {
  const { t } = useLanguage();
  const [url,                setUrl]                = useState('');
  const [claimText,          setClaimText]          = useState('');
  const [category,           setCategory]           = useState('News');
  const [includeWebResearch, setIncludeWebResearch] = useState(true);
  const [loading,            setLoading]            = useState(false);
  const [result,             setResult]             = useState(null);
  const [error,              setError]              = useState('');

  const categoryLabels = {
    News: t('news', 'News'),
    'Social Media': t('socialMedia', 'Social Media'),
    Health: t('health', 'Health'),
    Political: t('political', 'Political'),
    Finance: t('finance', 'Finance'),
    General: t('other', 'General')
  };

  const runCheck = async () => {
    if (!url.trim() && !claimText.trim()) return;
    setLoading(true); setError(''); setResult(null);
    try {
      const data = await checkSource({ url, claimText, category, includeWebResearch });
      setResult(data);
    } catch (err) {
      setError(err.message || 'Unable to run Source Intelligence. Keep backend running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setUrl(''); setClaimText(''); setCategory('News');
    setIncludeWebResearch(true); setResult(null); setError('');
  };

  const loadSample = sample => {
    setUrl(sample.url); setClaimText(sample.claimText);
    setResult(null); setError('');
  };

  return (
    <main className="section-shell page-pad source-intelligence-page">

      {/* Page heading */}
      <div className="page-heading reveal">
        <p className="eyebrow"><Globe2 size={16} /> {t('sourceIntel', 'Source Intelligence')}</p>
        <h1>{t('sourceHeading', 'Know the source before you trust the story.')}</h1>
        <p>{t('sourceLead', 'Analyze any website, article, domain, or social post URL for credibility, risk flags, fact-check matches, and evidence balance.')}</p>
      </div>

      {/* Two-column layout */}
      <section className="source-intel-layout">

        {/* ── INPUT PANEL ── */}
        <div className="panel glass source-input-panel reveal">
          <div className="panel-title">
            <h2>{t('sourceInput', 'Source Check')}</h2>
            <button className="text-button" onClick={reset}>
              <RotateCcw size={15} /> {t('reset', 'Reset')}
            </button>
          </div>

          <label className="field-label">{t('sourceUrl', 'Website / article / social URL')}</label>
          <div className="url-input">
            <Globe2 size={18} />
            <input
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="https://example.com/article or domain.com"
            />
          </div>

          <label className="field-label">{t('claimLabel', 'Optional claim text')}</label>
          <textarea
            value={claimText}
            onChange={e => setClaimText(e.target.value)}
            maxLength={5000}
            placeholder={t('pasteClaim', 'Paste the claim that this source is making, if available...')}
          />

          <div className="control-block">
            <span>{t('category', 'Category')}</span>
            <div className="chip-group">
              {categories.map(item => (
                <button
                  key={item}
                  className={category === item ? 'chip active' : 'chip'}
                  onClick={() => setCategory(item)}
                >
                  {categoryLabels[item] || item}
                </button>
              ))}
            </div>
          </div>

          <label className="toggle-row">
            <input
              type="checkbox"
              checked={includeWebResearch}
              onChange={e => setIncludeWebResearch(e.target.checked)}
            />
            <span>{t('includeResearch', 'Include optional web research hooks')}</span>
          </label>

          <div className="sample-strip">
            <span>{t('trySample', 'Try:')}</span>
            {samples.map(sample => (
              <button key={sample.label} onClick={() => loadSample(sample)}>
                {sample.label}
              </button>
            ))}
          </div>

          <button
            className="button primary analyze-button"
            onClick={runCheck}
            disabled={loading || (!url.trim() && !claimText.trim())}
          >
            {loading ? <Loader2 className="spin" size={19} /> : <Search size={19} />}
            {loading ? t('buildingReport', 'Building intelligence report...') : t('analyzeSource', 'Analyze Source')}
          </button>
        </div>

        {/* ── RESULT PANEL ── */}
        <div className="panel glass source-result-panel reveal delay-1">
          <div className="panel-title">
            <h2>{t('intelligenceReport', 'Intelligence Report')}</h2>
            <span className="keyboard-hint">{t('websiteTrust', 'Website Trust')}</span>
          </div>

          {/* Loading */}
          {loading && (
            <div className="analysis-loader">
              <div className="ember-spinner" />
              <h3>{t('sourceLoadingTitle', 'Investigating source...')}</h3>
              <p>{t('sourceLoadingText', 'Checking registry, fact-check API, risk flags, and evidence balance.')}</p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="empty-result error-result">
              <h3>{t('sourceFailed', 'Source check failed')}</h3>
              <p>{error}</p>
            </div>
          )}

          {/* Empty */}
          {!loading && !error && !result && (
            <div className="empty-result">
              <ShieldCheck size={48} />
              <h3>{t('sourceEmptyTitle', 'Paste a source to begin')}</h3>
              <p>
                {t('sourceEmptyText', 'VERIFAI will calculate Domain Trust Score, Website Trust, risk flags, evidence balance, and trusted references.')}
              </p>
            </div>
          )}

          {/* Result */}
          {!loading && result && (
            <div className="source-report-stack">
              <div className="source-report-top">
                <DomainTrustScoreCard report={result} />
                <WebsiteTrustBadge    report={result} />
              </div>
              <SourceComparisonTable comparison={result.source_comparison} />
              <EvidenceTabs report={result} />
            </div>
          )}
        </div>

      </section>
    </main>
  );
}
