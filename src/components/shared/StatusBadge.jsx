export default function StatusBadge({ status, label }) {
  let icon = '';
  let colorClass = '';

  switch (status) {
    case 'green':
      icon = '✓';
      colorClass = 'badge-green';
      break;
    case 'yellow':
      icon = '⚠';
      colorClass = 'badge-yellow';
      break;
    case 'red':
      icon = '⚠';
      colorClass = 'badge-red';
      break;
    default:
      colorClass = 'badge-green';
  }

  return (
    <span className={`badge ${colorClass}`}>
      {icon && <span style={{ marginRight: '4px' }}>{icon}</span>}
      {label}
    </span>
  );
}
