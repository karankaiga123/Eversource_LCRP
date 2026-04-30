import React from 'react';
import KpiCard from '../components/shared/KpiCard';
import ProgressBar from '../components/shared/ProgressBar';
import DrillDownButton from '../components/shared/DrillDownButton';
import LineChart from '../components/charts/LineChart';
import DoughnutChart from '../components/charts/DoughnutChart';
import BarChart from '../components/charts/BarChart';
import { useScenario } from '../hooks/useScenario';
import { useFilters } from '../hooks/useFilters';
import data from '../data/der.json';

export default function DERModernization() {
  const { kpis, hostingScenarios, derQueue, feederReadiness, amiByRegion, amiDeploymentByYear, gridModRoi, derQueueByRegion } = data;
  const { activeTab, setActiveTab, sliders, updateSlider } = useScenario('base');
  const { filters } = useFilters();

  const scale = filters.jurisdiction === 'ma' ? 0.6 : filters.jurisdiction === 'ct' ? 0.3 : filters.jurisdiction === 'ri' ? 0.1 : 1.0;
  const yearOffset = (parseInt(filters.year) - 2026) * 0.05;
  const multiplier = scale * (1 + yearOffset);

  const currentScenarioData = hostingScenarios[activeTab];

  const hostingData = {
    labels: hostingScenarios.years,
    datasets: [
      {
        label: 'Hosting capacity',
        data: currentScenarioData.hosting,
        borderColor: '#185FA5',
        backgroundColor: 'rgba(24,95,165,0.2)',
        fill: true,
      },
      {
        label: 'DER queue',
        data: currentScenarioData.queue,
        borderColor: '#D85A30',
        backgroundColor: 'transparent',
      },
      {
        label: 'Constraint threshold',
        data: Array(7).fill(hostingScenarios.constraintThreshold),
        borderColor: '#A32D2D',
        borderDash: [5, 5],
        pointRadius: 0,
        fill: false,
      }
    ]
  };

  const doughnutData = {
    labels: derQueue.labels,
    datasets: [
      { data: derQueue.values, backgroundColor: derQueue.colors }
    ]
  };

  const amiBarData = {
    labels: amiDeploymentByYear.labels,
    datasets: [
      { label: 'Deployed', data: amiDeploymentByYear.deployed, backgroundColor: '#185FA5' },
      { label: 'Target', data: amiDeploymentByYear.target, backgroundColor: '#D3D1C7' }
    ]
  };

  // What-If scenario logic
  const ev = sliders.evMultiplier;
  const solar = sliders.solarPace;
  const capex = sliders.gridModCapex;

  const hostingNeeded = (2.8 * ev * 0.6 + 2.8 * solar * 0.4).toFixed(1);
  const feedersNeeded = Math.round(142 * ev * 0.7 + 142 * solar * 0.3);
  const addCapex = Math.round((ev - 1) * 280 + (solar - 1) * 150 - (capex - 1) * 90);
  const constraintRisk = ev > 1.4 || solar > 1.4 ? 'High' : (ev > 1.1 || solar > 1.1 ? 'Medium' : 'Low');
  const amiYear = ev > 1.3 ? '2026' : '2027';

  return (
    <div>
      <div className="grid-4">
        <KpiCard label="Total hosting capacity" value={`${(kpis.hostingCapacity.value * multiplier).toFixed(1)} GW`} status={kpis.hostingCapacity.status} subtext={`Queue: ${(kpis.hostingCapacity.queue * multiplier).toFixed(1)} GW | Headroom: ${((kpis.hostingCapacity.value - kpis.hostingCapacity.queue) * multiplier).toFixed(1)} GW`} />
        <KpiCard label="Solar interconnected YTD" value={`${(kpis.solarYTD.value * multiplier).toFixed(0)} MW`} status={kpis.solarYTD.status} subtext={`vs. ${(kpis.solarYTD.plan * multiplier).toFixed(0)} MW plan | +10.5%`} />
        <KpiCard label="EV chargers enabled" value={`${Math.min(100, (kpis.evFeeders.value * multiplier).toFixed(0))}%`} status={kpis.evFeeders.status} subtext={`Feeders ready | Target ${kpis.evFeeders.target}% by ${kpis.evFeeders.targetYear}`} />
        <KpiCard label="AMI deployment" value={`${Math.min(100, (kpis.amiDeployment.value * multiplier).toFixed(0))}%`} status={kpis.amiDeployment.status} subtext={`${(kpis.amiDeployment.installed * multiplier).toFixed(2)}M of ${(kpis.amiDeployment.total * multiplier).toFixed(2)}M meters | 2027 target`} />
        <KpiCard label="DERMS assets controlled" value={(kpis.dermsAssets.value * multiplier).toFixed(0)} status={kpis.dermsAssets.status} subtext={`Real-time | Avg response: ${kpis.dermsAssets.responseTime} sec`} />
        <KpiCard label="Grid mod investment ROI" value={`${(kpis.gridModRoi.value * multiplier).toFixed(1)}x`} status={kpis.gridModRoi.status} subtext={`NPV $${(kpis.gridModRoi.npv * multiplier).toFixed(1)}B | Payback: ${kpis.gridModRoi.payback} yrs`} />
        <KpiCard label="Data Quality Index" value={`${(98.5 * multiplier).toFixed(1)}%`} status="green" subtext="System-wide data health" />
        <KpiCard label="Interconn. Lead Time" value={`${(42 * (1 + yearOffset)).toFixed(0)} days`} status="yellow" subtext="Target: <30 days" />
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: '2fr 1fr' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 className="text-lg">Hosting Capacity vs. DER Queue (GW)</h3>
            <div className="tabs-container">
              <button className={`tab-btn ${activeTab === 'base' ? 'active' : ''}`} onClick={() => setActiveTab('base')}>Base case</button>
              <button className={`tab-btn ${activeTab === 'high' ? 'active' : ''}`} onClick={() => setActiveTab('high')}>High-growth EV</button>
              <button className={`tab-btn ${activeTab === 'low' ? 'active' : ''}`} onClick={() => setActiveTab('low')}>Low-growth</button>
            </div>
          </div>
          <LineChart data={hostingData} height={240} options={{ animation: { duration: 0 } }} />
        </div>
        <div className="card">
          <h3 className="text-lg">DER Queue Breakdown (MW)</h3>
          <DoughnutChart data={doughnutData} height={220} />
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 className="text-lg" style={{ marginBottom: '1.5rem' }}>Feeder Readiness</h3>
          {feederReadiness.map(item => (
            <ProgressBar key={item.label} label={item.label} value={item.pct} color={item.color} />
          ))}
        </div>
        
        <div className="card">
          <h3 className="text-lg" style={{ marginBottom: '1rem' }}>AMI Deployment by Region</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            {amiByRegion.map(r => (
              <div key={r.region} style={{ padding: '0.75rem', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', borderLeft: `4px solid ${r.color}` }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{r.region}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontWeight: 'bold' }}>{r.pct}%</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{r.meters}</span>
                </div>
              </div>
            ))}
            <div style={{ padding: '0.75rem', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', borderLeft: `4px solid #185FA5` }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Overall</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontWeight: 'bold' }}>78%</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>1.24M</span>
                </div>
              </div>
          </div>
          <BarChart data={amiBarData} height={200} />
        </div>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3 className="text-lg" style={{ marginBottom: '1.5rem' }}>Grid Modernization ROI</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
          {gridModRoi.map(item => (
            <div key={item.category} style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ width: '200px', fontSize: '0.875rem' }}>{item.category}</div>
              <div style={{ flex: 1, backgroundColor: 'var(--border-light)', height: '24px', borderRadius: '4px', overflow: 'hidden', position: 'relative' }}>
                <div style={{ width: `${(item.npv / 432) * 100}%`, height: '100%', backgroundColor: item.color }}></div>
                <span style={{ position: 'absolute', left: '8px', top: '2px', fontSize: '0.75rem', color: item.npv > 200 ? 'white' : 'var(--text-primary)', fontWeight: 'bold' }}>${item.npv}M</span>
              </div>
            </div>
          ))}
        </div>
        <div style={{ padding: '1rem', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', fontWeight: 'bold' }}>
          Summary row: Total benefit $1.60B | Investment $750M | Net NPV +$850M | BCR 2.4x | Payback 6.2 yrs
        </div>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3 className="text-lg">DER Queue by Region</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>Region</th>
              <th>Total MW</th>
              <th>Solar</th>
              <th>Storage</th>
              <th>EV</th>
              <th>Approval Rate</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {derQueueByRegion.map(r => (
              <tr key={r.region}>
                <td>{r.region}</td>
                <td>{r.total}</td>
                <td>{r.solar}</td>
                <td>{r.storage}</td>
                <td>{r.ev || '—'}</td>
                <td>{r.approvalRate}%</td>
                <td style={{ color: `var(--status-${r.status})` }}>● {r.status === 'green' ? 'On track' : r.status === 'yellow' ? 'Constrained/Watch' : 'Backlogged'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card" style={{ marginBottom: '2rem', backgroundColor: 'var(--color-blue-50)' }}>
        <h3 className="text-lg" style={{ color: 'var(--color-blue-800)' }}>What-If Scenario Simulator</h3>
        <div className="grid-2">
          <div>
            <div className="slider-group">
              <div className="slider-label"><span>EV adoption multiplier</span> <span>{ev.toFixed(1)}x</span></div>
              <input type="range" className="slider-input" min="0.5" max="2.0" step="0.1" value={ev} onChange={(e) => updateSlider('evMultiplier', e.target.value)} />
            </div>
            <div className="slider-group">
              <div className="slider-label"><span>Solar interconnection pace</span> <span>{solar.toFixed(1)}x</span></div>
              <input type="range" className="slider-input" min="0.5" max="2.0" step="0.1" value={solar} onChange={(e) => updateSlider('solarPace', e.target.value)} />
            </div>
            <div className="slider-group">
              <div className="slider-label"><span>Grid-mod capex acceleration</span> <span>{capex.toFixed(2)}x</span></div>
              <input type="range" className="slider-input" min="0.8" max="1.5" step="0.05" value={capex} onChange={(e) => updateSlider('gridModCapex', e.target.value)} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div style={{ padding: '1rem', backgroundColor: 'white', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Hosting capacity needed</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{hostingNeeded} GW</div>
            </div>
            <div style={{ padding: '1rem', backgroundColor: 'white', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Feeder upgrades required</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{feedersNeeded}</div>
            </div>
            <div style={{ padding: '1rem', backgroundColor: 'white', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Additional capex</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: addCapex > 0 ? 'var(--status-red)' : 'var(--status-green)' }}>
                {addCapex > 0 ? '+' : ''}${addCapex}M
              </div>
            </div>
            <div style={{ padding: '1rem', backgroundColor: 'white', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Constraint risk (2028)</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: constraintRisk === 'High' ? 'var(--status-red)' : constraintRisk === 'Medium' ? 'var(--status-yellow)' : 'var(--status-green)' }}>
                {constraintRisk}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="action-buttons">
        <DrillDownButton label="South MA hosting detail →" onClick={() => {}} />
        <DrillDownButton label="Rural backlog resolution →" onClick={() => {}} />
        <DrillDownButton label="Export ESMP mod table →" onClick={() => {}} />
        <DrillDownButton label="DERMS upgrade plan →" onClick={() => {}} />
      </div>
    </div>
  );
}
