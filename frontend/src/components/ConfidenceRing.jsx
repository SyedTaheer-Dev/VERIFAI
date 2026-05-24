export default function ConfidenceRing({ value = 0, label = 'Confidence' }) {
  const safe         = Math.max(0, Math.min(100, Number(value) || 0));
  const radius       = 56;
  const circumference = 2 * Math.PI * radius;
  const offset       = circumference - (safe / 100) * circumference;

  return (
    <div
      className="confidence-ring-wrap"
      style={{ width: 140, height: 140 }}
      aria-label={`${label}: ${safe}%`}
    >
      <svg
        viewBox="0 0 140 140"
        width="140"
        height="140"
        style={{ transform: 'rotate(-90deg)' }}
        role="img"
      >
        <circle
          className="ring-track"
          cx="70" cy="70" r={radius}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <circle
          className="ring-fill"
          cx="70" cy="70" r={radius}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="confidence-ring-label">
        <strong style={{ fontSize: '1.5rem' }}>{Math.round(safe)}%</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}
