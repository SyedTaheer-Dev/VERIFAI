import {
  AlertTriangle, Download, ExternalLink, FileText, Flag, Flame,
  HelpCircle, Image as ImageIcon, Info, Link2, Loader2,
  Play, RotateCcw, Save, Search, Share2, Smartphone, Video
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import ConfidenceRing from '../components/ConfidenceRing.jsx';
import FileDropzone from '../components/FileDropzone.jsx';
import ScoreBar from '../components/ScoreBar.jsx';
import VerdictBadge from '../components/VerdictBadge.jsx';
import {
  DomainTrustScoreCard,
  MisinformationRiskFlags,
  SourceComparisonTable,
  WebsiteTrustBadge,
  WhyThisResultPanel
} from '../components/SourceIntelligenceComponents.jsx';
import { analyzeContent, checkSource } from '../lib/api.js';
import { sampleCases } from '../lib/mockData.js';
import { useLanguage } from '../i18n.jsx';

const tabs = [
  { id: 'text',       label: 'Text',        key: 'tabText',       icon: FileText   },
  { id: 'image',      label: 'Image',       key: 'tabImage',      icon: ImageIcon  },
  { id: 'multimodal', label: 'Multimodal',  key: 'tabMultimodal', icon: Search     },
  { id: 'social',     label: 'Social Post', key: 'socialPost',    icon: Smartphone },
  { id: 'video',      label: 'Video Claim', key: 'videoClaim',     icon: Video      }
];

const categories  = ['News', 'Social Media', 'Screenshot', 'Article', 'Political', 'Health', 'Finance', 'Other'];
const platforms   = ['Instagram', 'Facebook', 'X/Twitter', 'WhatsApp', 'Telegram', 'Other'];

export default function Analyze() {
  const { t } = useLanguage();
  const [activeTab,     setActiveTab]     = useState('multimodal');
  const [text,          setText]          = useState(() => sessionStorage.getItem('verifai_draft_text') || '');
  const [sourceUrl,     setSourceUrl]     = useState('');
  const [videoCaption,  setVideoCaption]  = useState('');
  const [preview,       setPreview]       = useState('');
  const [imageFile,     setImageFile]     = useState(null);
  const [category,      setCategory]      = useState('Social Media');
  const [platform,      setPlatform]      = useState('Instagram');
  const [loading,       setLoading]       = useState(false);
  const [loadingIndex,  setLoadingIndex]  = useState(0);
  const [result,        setResult]        = useState(null);
  const [error,         setError]         = useState('');

  const loadingSteps = [
    t('loadingStep1', 'Extracting claim...'),
    t('loadingStep2', 'Reading OCR signals...'),
    t('loadingStep3', 'Checking trusted sources...'),
    t('loadingStep4', 'Scoring evidence...'),
    t('loadingStep5', 'Synthesizing verdict...')
  ];

  const categoryLabels = {
    News: t('news', 'News'),
    'Social Media': t('socialMedia', 'Social Media'),
    Screenshot: t('screenshot', 'Screenshot'),
    Article: t('article', 'Article'),
    Political: t('political', 'Political'),
    Health: t('health', 'Health'),
    Finance: t('finance', 'Finance'),
    Other: t('other', 'Other')
  };

  /* Persist draft */
  useEffect(() => { sessionStorage.setItem('verifai_draft_text', text); }, [text]);

  /* Loading step cycle */
  useEffect(() => {
    if (!loading) return;
    const interval = setInterval(
      () => setLoadingIndex(v => (v + 1) % loadingSteps.length),
      1100
    );
    return () => clearInterval(interval);
  }, [loading]);

  /* Ctrl/Cmd + Enter shortcut */
  useEffect(() => {
    const handleKey = event => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        analyze();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  const combinedText = useMemo(() => [
    text,
    videoCaption && `Video caption/transcript: ${videoCaption}`,
    sourceUrl && `Source URL: ${sourceUrl}`,
    platform && activeTab === 'social' ? `Platform: ${platform}` : ''
  ].filter(Boolean).join('\n\n'), [text, videoCaption, sourceUrl, platform, activeTab]);

  useEffect(() => {
    if (!result) return;
    try {
      const existing = JSON.parse(localStorage.getItem('verifai_history') || '[]');
      const item = {
        analysis_id: result.analysis_id || `local-${Date.now()}`,
        verdict: result.verdict || 'UNVERIFIED',
        confidence: result.confidence || 0,
        text_preview: (combinedText || result.explanation || 'Saved verification report').slice(0, 220),
        category: category.toLowerCase().replaceAll(' ', '_'),
        timestamp: new Date().toISOString(),
        source_url: sourceUrl || null
      };
      const deduped = [item, ...existing.filter(entry => entry.analysis_id !== item.analysis_id)].slice(0, 50);
      localStorage.setItem('verifai_history', JSON.stringify(deduped));
    } catch {
      // Local history is optional; analysis still works if storage is blocked.
    }
  }, [result, combinedText, category, sourceUrl]);


  const canAnalyze = combinedText.trim() || preview;
  const mode = activeTab === 'image' ? 'image' : activeTab === 'text' ? 'text' : 'multimodal';

  const analyze = async () => {
    if (!canAnalyze) return;
    setLoading(true); setResult(null); setError(''); setLoadingIndex(0);
    try {
      const apiResult = await analyzeContent({
        text:         combinedText,
        imagePreview: preview,
        imageFile,
        imageUrl:     sourceUrl && /^https?:\/\/.*\.(png|jpg|jpeg|webp)(\?.*)?$/i.test(sourceUrl) ? sourceUrl : null,
        sourceUrl,
        videoCaption,
        mode,
        inputMode:    activeTab,
        category:     category.toLowerCase().replaceAll(' ', '_')
      });

      let sourceIntelligence = null;
      if (sourceUrl?.trim()) {
        try {
          sourceIntelligence = await checkSource({
            url: sourceUrl, claimText: combinedText, category, includeWebResearch: true
          });
        } catch (sourceErr) {
          sourceIntelligence = {
            error:              sourceErr.message,
            verdict:            'SOURCE CHECK UNAVAILABLE',
            domain_trust_score: 0,
            trust_level:        'UNKNOWN',
            risk_flags:         [],
            short_summary:      'Source Intelligence could not complete for this URL.'
          };
        }
      }

      setResult({ ...apiResult, source_intelligence: sourceIntelligence });
    } catch (err) {
      setError(err.message || 'Unable to analyze. Make sure the Node backend is running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setText(''); setVideoCaption(''); setSourceUrl(''); setPreview('');
    setImageFile(null); setCategory('Social Media'); setPlatform('Instagram');
    setResult(null); setError('');
    sessionStorage.removeItem('verifai_draft_text');
  };

  const loadSample = sample => {
    setText(sample.text);
    setCategory(sample.category || 'Social Media');
    setActiveTab('social');
    setResult(null);
    setError('');
  };

  const share = () => {
    if (!result) return;
    navigator.clipboard?.writeText(
      `${window.location.origin}${window.location.pathname}?result=${result.analysis_id || 'local'}`
    );
    alert(t('copied', 'Result link copied.'));
  };

  const evidenceHighlights = result?.evidence_highlights || [
    ...(result?.flags?.slice(0, 3).map(flag => ({ title: 'Risk Signal',    detail: flag,                                        tone: 'warning' })) || []),
    ...(result ? [{ title: 'Recommendation', detail: result.recommended_action || 'Review evidence before sharing.', tone: 'info' }] : [])
  ];

  const sources = result?.sources_checked || [];
  const why     = result?.why_verdict || {};

  return (
    <main className="section-shell page-pad analyze-page">

      {/* Page heading */}
      <div className="page-heading reveal">
        <p className="eyebrow"><Flame size={16} /> {t('verificationConsole', 'Verification console')}</p>
        <h1>{t('analyzeViral', 'Analyze viral content with')} <span>{t('evidence', 'evidence.')}</span></h1>
        <p>{t('analyzeLead', 'Submit text, screenshots, captions, source links, or video claims. VERIFAI returns a research-style verdict with confidence, risk flags, and evidence transparency.')}</p>
      </div>

      {/* Two-column layout */}
      <section className="analysis-layout">

        {/* ── INPUT PANEL ── */}
        <div className="panel input-panel glass reveal">
          <div className="panel-title">
            <h2>{t('inputZone', 'Input Zone')}</h2>
            <button className="text-button" onClick={reset}>
              <RotateCcw size={15} /> {t('reset', 'Reset')}
            </button>
          </div>

          {/* Mode tabs */}
          <div className="mode-tabs interactive">
            {tabs.map(({ id, label, key, icon: Icon }) => (
              <button
                key={id}
                className={activeTab === id ? 'active' : ''}
                onClick={() => setActiveTab(id)}
              >
                <Icon size={16} />
                {t(key, label)}
              </button>
            ))}
          </div>

          {/* Text input */}
          {(activeTab === 'text' || activeTab === 'multimodal' || activeTab === 'social') && (
            <>
              <label className="field-label" htmlFor="contentText">
                {t('claimLabel', 'Claim / headline / caption / post text')}
              </label>
              <textarea
                id="contentText"
                value={text}
                maxLength={5000}
                onChange={e => setText(e.target.value)}
                placeholder={t('pasteClaim', 'Paste claim, headline, caption, or any content you want to verify...')}
              />
              <div className="counter-row"><span>{text.length} / 5000</span></div>
            </>
          )}

          {/* Platform picker */}
          {activeTab === 'social' && (
            <div className="control-block">
              <span>{t('platform', 'Platform')}</span>
              <div className="chip-group">
                {platforms.map(item => (
                  <button
                    key={item}
                    className={platform === item ? 'chip active' : 'chip'}
                    onClick={() => setPlatform(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Video caption */}
          {activeTab === 'video' && (
            <>
              <label className="field-label" htmlFor="videoCaption">
                {t('videoCaptionLabel', 'Video caption / transcript / spoken claim')}
              </label>
              <textarea
                id="videoCaption"
                value={videoCaption}
                maxLength={5000}
                onChange={e => setVideoCaption(e.target.value)}
                placeholder={t('videoCaptionPlaceholder', 'Paste the video caption, transcript excerpt, or the main spoken claim...')}
              />
              <p className="helper-note">
                <Info size={14} /> {t('videoHelper', 'Full video parsing is not automatic. Paste captions/transcripts and upload a screenshot/frame for stronger verification.')}
              </p>
            </>
          )}

          {/* Image dropzone */}
          {(activeTab === 'image' || activeTab === 'multimodal' || activeTab === 'social') && (
            <>
              <label className="field-label">{t('imageEvidence', 'Screenshot / image evidence')}</label>
              <FileDropzone preview={preview} setPreview={setPreview} setImageFile={setImageFile} />
            </>
          )}

          {/* Source URL */}
          <label className="field-label" htmlFor="sourceUrl">{t('sourceUrl', 'Source URL')} <em style={{ fontStyle: 'normal', opacity: .6 }}>({t('optional', 'optional')})</em></label>
          <div className="url-input">
            <Link2 size={18} />
            <input
              id="sourceUrl"
              value={sourceUrl}
              onChange={e => setSourceUrl(e.target.value)}
              placeholder={t('sourceUrlPlaceholder', 'Paste Instagram, Facebook, article, image URL, or source link')}
            />
          </div>

          {/* Category */}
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

          {/* Sample strip */}
          <div className="sample-strip">
            <span>{t('trySample', 'Try sample:')}</span>
            {sampleCases.map(sample => (
              <button key={sample.label} onClick={() => loadSample(sample)}>
                {sample.label}
              </button>
            ))}
          </div>

          {/* Analyze button */}
          <button
            className="button primary analyze-button"
            onClick={analyze}
            disabled={loading || !canAnalyze}
          >
            {loading ? <Loader2 className="spin" size={19} /> : <Play size={19} />}
            {loading ? loadingSteps[loadingIndex] : t('analyzeContent', 'Analyze Content')}
          </button>
        </div>

        {/* ── RESULTS PANEL ── */}
        <div className="panel results-panel glass reveal delay-1">
          <div className="panel-title">
            <h2>{t('resultsZone', 'Results Zone')}</h2>
            <span className="keyboard-hint">{t('keyboardHint', 'Ctrl + Enter')}</span>
          </div>

          {/* Loading state */}
          {loading && (
            <div className="analysis-loader">
              <div className="ember-spinner" />
              <h3>{loadingSteps[loadingIndex]}</h3>
              <p>{t('loadingExplain', 'VERIFAI is extracting signals, checking sources, and preparing an evidence-backed verdict.')}</p>
              <div className="skeleton-stack">
                <div className="skeleton big" />
                <div className="skeleton" />
                <div className="skeleton short" />
              </div>
            </div>
          )}

          {/* Error state */}
          {!loading && error && (
            <div className="empty-result error-result">
              <AlertTriangle size={40} />
              <h3>{t('backendNeeded', 'Backend connection needed')}</h3>
              <p>{error}</p>
              <small>{t('corsHelp', 'Check CORS: use localhost:5173 or add your LAN IP to backend CORS origins.')}</small>
            </div>
          )}

          {/* Empty state */}
          {!loading && !result && !error && (
            <div className="empty-result">
              <HelpCircle size={46} />
              <h3>{t('submitBegin', 'Submit content to begin verification')}</h3>
              <p>{t('submitBeginText', 'Result will appear here as REAL or FAKE.')}</p>
            </div>
          )}

          {/* Result */}
          {!loading && result && (
            <div className="result-content binary-result-content">
              <div className={`binary-verdict-card ${String(result.verdict).toLowerCase() === 'real' ? 'real' : 'fake'}`}>
                <p>{t('finalResult', 'Final Verification Result')}</p>
                <VerdictBadge verdict={result.verdict} large />
              </div>
            </div>
          )}
        </div>

      </section>
    </main>
  );
}

function BadgeTone({ tone }) {
  return <span className={`badge-dot ${tone || 'info'}`} />;
}
