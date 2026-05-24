import { Calendar, Filter, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import VerdictBadge from '../components/VerdictBadge.jsx';
import { useLanguage } from '../i18n.jsx';
import { getHistory } from '../lib/api.js';
import { historyItems } from '../lib/mockData.js';

const verdictKeys = [
  ['All', 'all'], ['Verified True', 'verifiedTrue'], ['Likely True', 'likelyTrue'],
  ['Misleading', 'misleading'], ['Likely Fake', 'likelyFake'], ['Unverified', 'unverified'], ['Needs Evidence', 'needsEvidence']
];
const categoryKeys = [
  ['All', 'all'], ['News', 'news'], ['Social Media', 'socialMedia'], ['Screenshot', 'screenshot'],
  ['Article', 'article'], ['Political', 'political'], ['Health', 'health'], ['Finance', 'finance']
];

const normalize = value => String(value || '').toLowerCase().replaceAll('_', ' ');

function getStoredHistory() {
  try {
    const parsed = JSON.parse(localStorage.getItem('verifai_history') || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function History() {
  const { t } = useLanguage();
  const [items,    setItems]    = useState([]);
  const [query,    setQuery]    = useState('');
  const [verdict,  setVerdict]  = useState('All');
  const [category, setCategory] = useState('All');
  const [status,   setStatus]   = useState(t('loadingHistory', 'Loading history...'));

  useEffect(() => {
    const localItems = getStoredHistory();
    getHistory(1, {})
      .then(data => {
        const backendItems = data.items || [];
        setItems([...localItems, ...backendItems, ...(localItems.length || backendItems.length ? [] : historyItems)]);
        setStatus('');
      })
      .catch(() => {
        setItems([...localItems, ...historyItems]);
        setStatus(t('sampleHistory', 'Showing local sample history because backend history is unavailable.'));
      });
  }, [t]);

  const filtered = useMemo(() => items.filter(item => {
    const haystack = JSON.stringify(item).toLowerCase();
    const matchQuery = !query || haystack.includes(query.toLowerCase());
    const itemVerdict = normalize(item.verdict);
    const itemCategory = normalize(item.category);
    const matchVerdict = verdict === 'All' || itemVerdict.includes(normalize(verdict).replace('needs evidence', 'needs more evidence')) || itemVerdict.includes(normalize(verdict));
    const matchCategory = category === 'All' || itemCategory.includes(normalize(category));
    return matchQuery && matchVerdict && matchCategory;
  }), [items, query, verdict, category]);

  return (
    <main className="section-shell page-pad history-page">
      <div className="page-heading reveal">
        <p className="eyebrow"><Calendar size={16} /> {t('historyEyebrow', 'Analysis history')}</p>
        <h1>{t('historyTitleA', 'Review past')} <span>{t('historyTitleB', 'verification reports.')}</span></h1>
        <p>{t('historyLead', 'Search and filter recent analyses by verdict, category, date, and input type.')}</p>
      </div>

      <section className="filter-bar glass reveal">
        <div className="search-box">
          <Search size={18} />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder={t('searchAnalyses', 'Search your analyses...')} />
        </div>
        <div className="filter-row">
          <Filter size={16} />
          {verdictKeys.map(([value, key]) => <button key={value} className={verdict === value ? 'chip active' : 'chip'} onClick={() => setVerdict(value)}>{t(key, value)}</button>)}
        </div>
        <div className="filter-row">
          {categoryKeys.map(([value, key]) => <button key={value} className={category === value ? 'chip active' : 'chip'} onClick={() => setCategory(value)}>{t(key, value)}</button>)}
        </div>
      </section>

      {status && <p className="helper-note">{status}</p>}

      <section className="history-grid reveal">
        {filtered.map((item, idx) => (
          <article className="history-card glass" key={item.analysis_id || idx}>
            <VerdictBadge verdict={item.verdict} />
            <p>{item.text_preview || item.input_text || item.text || 'No text preview available.'}</p>
            <div><span>{String(item.category || 'uncategorized').replaceAll('_', ' ')}</span><b>{Math.round(item.confidence || 0)}%</b></div>
            <small>{item.timestamp ? new Date(item.timestamp).toLocaleString() : 'Sample result'}</small>
          </article>
        ))}
      </section>

      {!filtered.length && <div className="empty-result glass history-empty"><h3>{t('noReports', 'No verification reports found. Run an analysis first or change filters.')}</h3></div>}
    </main>
  );
}
