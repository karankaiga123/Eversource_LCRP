import StatusBadge from './StatusBadge';
import { ArrowUpRight } from 'lucide-react';

export default function KpiCard({ label, value, subtext, status, badge, variant }) {
  return (
    <div className={`card kpi-card ${variant === 'dark' ? 'variant-dark' : ''}`}>
      <div className="kpi-header">
        <div className="kpi-label">{label}</div>
        <div className="kpi-icon-container">
          <ArrowUpRight size={18} />
        </div>
      </div>
      <div className="kpi-value">{value}</div>
      <div className="kpi-footer">
        {badge && <StatusBadge status={status} label={badge} />}
        <div className="kpi-subtext">{subtext}</div>
      </div>
    </div>
  );
}
