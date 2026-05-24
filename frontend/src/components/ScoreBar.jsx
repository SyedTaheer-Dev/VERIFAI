export default function ScoreBar({ label, value }) {
  const hasValue = value !== null && value !== undefined && !Number.isNaN(Number(value));
  const safe = hasValue ? Math.max(0, Math.min(100, Math.round(Number(value)))) : 0;
  const tone = safe >= 80 ? 'good' : safe >= 55 ? 'warn' : 'danger';
  return (
    <div className="score-bar-row" data-score-tone={tone}>
      <div className="score-bar-head">
        <span>{label}</span>
        <b>{hasValue ? `${safe}%` : 'N/A'}</b>
      </div>
      <div className="score-bar-track" aria-hidden="true">
        <span className="score-bar-fill" style={{ width: `${safe}%` }} />
      </div>
    </div>
  );
}
