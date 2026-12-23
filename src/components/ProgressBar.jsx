export default function ProgressBar({ value, compact = false }) {
  return (
    <div className={`progress-track ${compact ? 'progress-compact' : ''}`} role="progressbar" aria-valuenow={value} aria-valuemin="0" aria-valuemax="100" aria-label={`Progression ${value}%`}>
      <span className="progress-value" style={{ width: `${value}%` }} />
    </div>
  );
}
