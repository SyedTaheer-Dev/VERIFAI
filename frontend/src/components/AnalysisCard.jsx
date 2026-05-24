import VerdictBadge from './VerdictBadge.jsx';

const fallbackThumb = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="360" viewBox="0 0 600 360"><rect width="600" height="360" fill="%23060A10"/><circle cx="300" cy="180" r="90" fill="%2300D4FF" opacity="0.18"/><text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle" fill="%23E8F4FD" font-family="Arial" font-size="32">VERIFAI</text></svg>';

export default function AnalysisCard({ item }) {
  const date = item.timestamp ? new Date(item.timestamp).toLocaleString() : item.date;
  return (
    <article className="analysis-card reveal">
      <div className="card-thumb">
        <img src={item.thumb || fallbackThumb} alt="Recent analysis thumbnail" />
        <VerdictBadge verdict={item.verdict} />
      </div>
      <div className="card-content">
        <div className="card-meta"><span>{item.category || 'Uncategorized'}</span><span>{date}</span></div>
        <p>{item.text_preview || item.text || 'No stored text preview for this analysis.'}</p>
        <div className="mini-confidence"><span>Confidence</span><strong>{Math.round(item.confidence || 0)}%</strong></div>
      </div>
    </article>
  );
}
