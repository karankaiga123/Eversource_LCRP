export default function ProgressBar({ label, value, max = 100, color = 'var(--color-blue-600)', suffix = '%' }) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className="progress-container">
      <div className="progress-label">
        <span>{label}</span>
        <span className="font-semibold">{value}{suffix}</span>
      </div>
      <div className="progress-track" role="progressbar" aria-valuenow={value} aria-valuemin="0" aria-valuemax={max}>
        <div 
          className="progress-fill" 
          style={{ width: `${percentage}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
