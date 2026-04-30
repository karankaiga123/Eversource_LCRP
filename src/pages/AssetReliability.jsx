import KpiCard from '../components/shared/KpiCard';
import ProgressBar from '../components/shared/ProgressBar';
import DrillDownButton from '../components/shared/DrillDownButton';
import DualAxisChart from '../components/charts/DualAxisChart';
import StackedBarChart from '../components/charts/StackedBarChart';
import BarChart from '../components/charts/BarChart';
import data from '../data/assets.json';
import { useFilters } from '../hooks/useFilters';

// Mini Gauge Component
function MiniGauge({ label, score, color }) {
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const strokeDasharray = `${(score / 100) * circumference} ${circumference}`;

  return (
    <div style={{ textAlign: 'center' }}>
      <svg width="56" height="56" viewBox="0 0 56 56">
        <circle cx="28" cy="28" r={radius} fill="none" stroke="var(--border-light)" strokeWidth="6" />
        <circle 
          cx="28" cy="28" r={radius} fill="none" 
          stroke={color} strokeWidth="6" 
          strokeDasharray={strokeDasharray} 
          strokeDashoffset={circumference / 4} 
          strokeLinecap="round"
          transform="rotate(-90 28 28)"
        />
        <text x="50%" y="50%" textAnchor="middle" dy=".3em" fontSize="14" fontWeight="bold" fill="var(--text-primary)">
          {score}
        </text>
      </svg>
      <div style={{ fontSize: '0.75rem', marginTop: '4px' }}>{label}</div>
    </div>
  );
}

export default function AssetReliability() {
  const { kpis, saidiSaifiTrend, ageDistribution, conditionScores, stormHardeningProgress, feederReliability, cableReplacement } = data;
  const { filters } = useFilters();

  const scale = filters.jurisdiction === 'ma' ? 0.6 : filters.jurisdiction === 'ct' ? 0.3 : filters.jurisdiction === 'ri' ? 0.1 : 1.0;
  const yearOffset = (parseInt(filters.year) - 2026) * 0.05;
  const multiplier = scale * (1 + yearOffset);

  const dualAxisData = {
    labels: saidiSaifiTrend.labels,
    datasets: [
      {
        label: 'SAIDI',
        data: saidiSaifiTrend.saidi.map(v => (v * multiplier).toFixed(1)),
        borderColor: '#4f46e5',
        backgroundColor: 'rgba(79, 70, 229, 0.1)',
        fill: true,
        yAxisID: 'y',
      },
      {
        label: 'SAIDI Benchmark',
        data: Array(12).fill((saidiSaifiTrend.saidiTarget * multiplier).toFixed(1)),
        borderColor: '#6b7280',
        borderDash: [5, 5],
        yAxisID: 'y',
        pointRadius: 0
      },
      {
        label: 'SAIFI',
        data: saidiSaifiTrend.saifi.map(v => (v * multiplier).toFixed(2)),
        borderColor: '#dc2626',
        borderDash: [5, 5],
        yAxisID: 'y1',
      },
      {
        label: 'SAIFI Benchmark',
        data: Array(12).fill((saidiSaifiTrend.saifiTarget * multiplier).toFixed(2)),
        borderColor: '#6b7280',
        borderDash: [2, 2],
        yAxisID: 'y1',
        pointRadius: 0
      }
    ]
  };

  const stackedData = {
    labels: ageDistribution.classes,
    datasets: [
      { label: '0–20 yrs', data: ageDistribution.young.map(v => (v * multiplier).toFixed(0)), backgroundColor: '#16a34a' },
      { label: '20–40 yrs', data: ageDistribution.mid.map(v => (v * multiplier).toFixed(0)), backgroundColor: '#f59e0b' },
      { label: '>40 yrs EOL', data: ageDistribution.eol.map(v => (v * multiplier).toFixed(0)), backgroundColor: '#dc2626' }
    ]
  };

  const cableData = {
    labels: cableReplacement.labels,
    datasets: [
      { label: 'Actual', data: cableReplacement.actual.map(v => (v * multiplier).toFixed(0)), backgroundColor: '#4f46e5' },
      { label: 'Plan', data: cableReplacement.plan.map(v => (v * multiplier).toFixed(0)), backgroundColor: '#9ca3af' }
    ]
  };

  return (
    <div>
      <div className="grid-4">
        <KpiCard variant="dark" label="SAIDI (min/customer/yr)" value={(kpis.saidi.value * multiplier).toFixed(1)} status={kpis.saidi.status} subtext={`Benchmark: <${kpis.saidi.benchmark} | Prior yr: ${kpis.saidi.prior}`} />
        <KpiCard label="SAIFI (outages/customer)" value={(kpis.saifi.value * multiplier).toFixed(2)} status={kpis.saifi.status} subtext={`Benchmark: <${kpis.saifi.benchmark} | Prior yr: ${kpis.saifi.prior}`} />
        <KpiCard label="Assets >40 yrs (EOL)" value={`${Math.min(100, (kpis.eolPercent.value * multiplier).toFixed(1))}%`} status={kpis.eolPercent.status} subtext={`Target: <${kpis.eolPercent.target}% by ${kpis.eolPercent.targetYear}`} />
        <KpiCard label="Storm hardening progress" value={`${Math.min(100, (kpis.stormHardening.value * multiplier).toFixed(0))}%`} status={kpis.stormHardening.status} subtext={`Target: ${kpis.stormHardening.target}% by ${kpis.stormHardening.targetYear}`} />
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="card">
          <h3 className="text-lg">SAIDI & SAIFI Trend</h3>
          <DualAxisChart data={dualAxisData} />
        </div>
        <div className="card">
          <h3 className="text-lg">Asset Age Distribution</h3>
          <StackedBarChart data={stackedData} />
        </div>
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="card">
          <h3 className="text-lg" style={{ marginBottom: '1.5rem' }}>Asset Condition Scores</h3>
          <div style={{ display: 'flex', justifyItems: 'center', justifyContent: 'space-around', marginBottom: '2rem' }}>
            {conditionScores.map(cs => (
              <MiniGauge key={cs.name} label={cs.name} score={cs.score} color={cs.color === '#185FA5' ? 'var(--color-blue-600)' : cs.color === '#3B6D11' ? 'var(--color-green-600)' : cs.color === '#BA7517' ? 'var(--color-amber-600)' : 'var(--color-red-600)'} />
            ))}
          </div>
          
          <h3 className="text-lg" style={{ marginBottom: '1rem' }}>Storm Hardening Progress</h3>
          {stormHardeningProgress.map(p => {
            const actual = (p.actual * multiplier).toFixed(0);
            const pct = (actual / p.target) * 100;
            const color = pct >= 90 ? 'var(--color-blue-600)' : pct >= 70 ? 'var(--color-amber-600)' : 'var(--color-red-600)';
            return (
              <ProgressBar key={p.label} label={p.label} value={actual} max={p.target} color={color} suffix={` / ${p.target}`} />
            );
          })}
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 className="text-lg">Feeder Reliability</h3>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Feeder/Area</th>
                  <th>SAIDI</th>
                  <th>SAIFI</th>
                  <th>Customers</th>
                  <th>Trend</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {feederReliability.map(f => (
                  <tr key={f.area}>
                    <td>{f.area}</td>
                    <td>{(f.saidi * multiplier).toFixed(1)}</td>
                    <td>{(f.saifi * multiplier).toFixed(2)}</td>
                    <td>{f.customers.toLocaleString()}</td>
                    <td>{f.trend === 'improving' ? 'Improving ↑' : f.trend === 'worsening' ? 'Worsening ↓' : 'Flat →'}</td>
                    <td style={{ color: `var(--status-${f.status})`, fontWeight: '600' }}>● {f.status === 'green' ? 'On target' : f.status === 'red' ? 'At risk' : 'Watch'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3 className="text-lg">Cumulative Cable Replacement (Miles)</h3>
        <BarChart data={cableData} height={220} />
      </div>

      <div className="action-buttons">
        <DrillDownButton label="South MA feeder detail →" onClick={() => {}} />
        <DrillDownButton label="Flood hardening plan →" onClick={() => {}} />
        <DrillDownButton label="Model SAIDI improvement →" onClick={() => {}} />
        <DrillDownButton label="Recloser replacement list →" onClick={() => {}} />
      </div>
    </div>
  );
}
