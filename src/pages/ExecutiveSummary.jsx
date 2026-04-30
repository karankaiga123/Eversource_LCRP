import KpiCard from '../components/shared/KpiCard';
import SummaryBox from '../components/shared/SummaryBox';
import DrillDownButton from '../components/shared/DrillDownButton';
import BarChart from '../components/charts/BarChart';
import LineChart from '../components/charts/LineChart';
import DoughnutChart from '../components/charts/DoughnutChart';
import data from '../data/executive.json';
import { useFilters } from '../hooks/useFilters';

export default function ExecutiveSummary() {
  const { kpis, capexByYear, rateBaseGrowth, capexByCategory, risks } = data;
  const { filters } = useFilters();

  // Simple scaling logic to make slicers "interact" with data
  const scale = filters.jurisdiction === 'ma' ? 0.6 : filters.jurisdiction === 'ct' ? 0.3 : filters.jurisdiction === 'ri' ? 0.1 : 1.0;
  
  // Also tweak based on year just for visual interactivity
  const yearOffset = (parseInt(filters.year) - 2026) * 0.05;
  const multiplier = scale * (1 + yearOffset);

  const barData = {
    labels: capexByYear.labels,
    datasets: [
      {
        label: 'Budgeted',
        data: capexByYear.budgeted.map(v => (v * multiplier).toFixed(1)),
        backgroundColor: '#4f46e5'
      },
      {
        label: 'Actual/Forecast',
        data: capexByYear.actual.map(v => v ? (v * multiplier).toFixed(1) : null),
        backgroundColor: '#0d9488'
      }
    ]
  };

  const lineData = {
    labels: rateBaseGrowth.labels,
    datasets: [
      {
        label: 'Actual/Forecast',
        data: rateBaseGrowth.actual.map(v => (v * multiplier).toFixed(1)),
        borderColor: '#4f46e5',
        backgroundColor: 'rgba(79, 70, 229, 0.1)',
        fill: true,
      },
      {
        label: 'Target trajectory',
        data: rateBaseGrowth.target.map(v => (v * multiplier).toFixed(1)),
        borderColor: '#0d9488',
        borderDash: [5, 5],
        fill: false,
      }
    ]
  };

  const doughnutData = {
    labels: capexByCategory.labels,
    datasets: [
      {
        data: capexByCategory.values.map(v => (v * multiplier).toFixed(1)),
        backgroundColor: ['#4f46e5', '#0d9488', '#f59e0b', '#ef4444'],
      }
    ]
  };

  return (
    <div>
      <SummaryBox text="5-year capex tracking at 98% of plan. Rate-base growth on track for 6.5% CAGR. Regulatory approvals at 73% (pending ESMP factor decision Jun 2026). Bill impact 2.1% YoY — within acceptable range." />
      
      <div className="grid-4">
        <KpiCard variant="dark" label="5-Year Capex Plan" value={`$${(kpis.capexPlan.value * multiplier).toFixed(1)}B`} badge={`-$${(1.4 * multiplier).toFixed(1)}B`} status={kpis.capexPlan.status} subtext={`of $${(kpis.capexPlan.target * multiplier).toFixed(1)}B plan (95%)`} />
        <KpiCard label="Rate-Base Growth CAGR" value={`${(kpis.rateBaseCagr.value * (1 + yearOffset)).toFixed(1)}%`} status={kpis.rateBaseCagr.status} subtext={`Target: ${kpis.rateBaseCagr.target}% | On track`} />
        <KpiCard label="Regulatory Approval %" value={`${Math.min(100, (kpis.regulatoryApproval.value * multiplier).toFixed(0))}%`} status={kpis.regulatoryApproval.status} subtext="Pending ESMP decision" />
        <KpiCard label="DER Hosting Capacity" value={`${(kpis.hostingCapacity.value * multiplier).toFixed(1)} GW`} status={kpis.hostingCapacity.status} subtext={`Headroom: ${((kpis.hostingCapacity.value - kpis.hostingCapacity.queue) * multiplier).toFixed(1)} GW`} />
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="card">
          <h3 className="text-lg">5-Year Capex Plan vs. Actual ($B)</h3>
          <BarChart data={barData} />
        </div>
        <div className="card">
          <h3 className="text-lg">Cumulative Rate-Base Growth ($B)</h3>
          <LineChart data={lineData} />
        </div>
        <div className="card">
          <h3 className="text-lg">Capex by Investment Category ($B)</h3>
          <DoughnutChart data={doughnutData} />
        </div>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3 className="text-lg">Top Risks to Capital Plan</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Risk</th>
              <th>Severity</th>
              <th>Exposure</th>
              <th>Mitigation</th>
              <th>Owner</th>
              <th>Due Date</th>
            </tr>
          </thead>
          <tbody>
            {risks.map(risk => (
              <tr key={risk.id}>
                <td>{risk.id}</td>
                <td className="font-semibold">{risk.title}</td>
                <td>
                  <span style={{ color: `var(--status-${risk.severity})`, fontWeight: '600' }}>
                    ● {risk.severity.charAt(0).toUpperCase() + risk.severity.slice(1)}
                  </span>
                </td>
                <td>{risk.exposure}</td>
                <td>{risk.mitigation}</td>
                <td>{risk.owner}</td>
                <td>{risk.due}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="action-buttons">
        <DrillDownButton label="View aging-infra detail →" onClick={() => console.log('aging')} />
        <DrillDownButton label="Run high-growth scenario →" onClick={() => console.log('scenario')} />
        <DrillDownButton label="Export ESMP report →" onClick={() => console.log('export')} />
      </div>
    </div>
  );
}
