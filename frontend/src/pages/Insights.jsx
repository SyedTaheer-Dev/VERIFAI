import { BarChart3, Flag, PieChart, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import MiniCharts from '../components/MiniCharts.jsx';
import { getStats } from '../lib/api.js';
import { categoryData, verdictData } from '../lib/mockData.js';
import { useLanguage } from '../i18n.jsx';

export default function Insights() {
  const { t } = useLanguage();
  const [stats, setStats]     = useState(null);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    getStats().then(setStats).catch(() => setOffline(true));
  }, []);

  const total = stats?.total_analyses ?? 248;
  const breakdown = stats?.verdict_breakdown
    || verdictData.reduce((acc, item) => ({ ...acc, [item.name]: item.value }), {});

  return (
    <main className="section-shell page-pad insights-page">

      <div className="page-heading reveal">
        <p className="eyebrow"><BarChart3 size={16} /> {t('insights', 'Insights dashboard')}</p>
        <h1>{t('insightsHeading', 'Track misinformation patterns.')}</h1>
        <p>{t('insightsLead', 'Understand verdict distribution, common flags, category trends, and source reliability across your analyses.')}</p>
      </div>

      {offline && (
        <p className="helper-note">{t('statsUnavailable', 'Backend stats unavailable. Showing local design sample.')}</p>
      )}

      <section className="kpi-grid reveal">
        <Kpi icon={PieChart}   value={total}                                            label={t('totalAnalyses', 'Total Analyses')} />
        <Kpi icon={Flag}       value={topVerdict(breakdown)}                             label={t('mostCommonVerdict', 'Most Common Verdict')} />
        <Kpi icon={TrendingUp} value={`${Math.round(stats?.avg_confidence || 78)}%`}    label={t('averageConfidence', 'Average Confidence')} />
        <Kpi icon={BarChart3}  value="Social Media"                                      label={t('topCategory', 'Top Category')} />
      </section>

      <MiniCharts
        verdictData={Object.entries(breakdown).map(([name, value]) => ({ name, value }))}
        categoryData={
          stats?.category_breakdown
            ? Object.entries(stats.category_breakdown).map(([name, value]) => ({ name, value }))
            : categoryData
        }
      />

      <section className="top-table glass reveal">
        <h2>{t('topSamples', 'Top misinformation samples')}</h2>
        <table>
          <thead>
            <tr>
              <th>{t('rank', 'Rank')}</th>
              <th>{t('claimSnippet', 'Claim Snippet')}</th>
              <th>{t('verdict', 'Verdict')}</th>
              <th>{t('category', 'Category')}</th>
              <th>{t('confidence', 'Confidence')}</th>
            </tr>
          </thead>
          <tbody>
            {[
              'Forwarded bank freeze warning',
              'Celebrity health miracle claim',
              'Edited political quote',
              'Out-of-context old flood image'
            ].map((row, i) => (
              <tr key={row}>
                <td>{i + 1}</td>
                <td>{row}</td>
                <td>{['LIKELY FAKE', 'MISLEADING', 'MISSING CONTEXT', 'ALTERED MEDIA'][i]}</td>
                <td>{['Finance', 'Health', 'Political', 'Social Media'][i]}</td>
                <td>{[88, 74, 69, 81][i]}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

    </main>
  );
}

function Kpi({ icon: Icon, value, label }) {
  return (
    <article className="kpi-card glass">
      <Icon />
      <b>{value}</b>
      <span>{label}</span>
    </article>
  );
}

function topVerdict(map) {
  const entries = Object.entries(map);
  if (!entries.length) return 'UNVERIFIED';
  return entries.sort((a, b) => b[1] - a[1])[0][0];
}
