import React from 'react';
import KpiCard from '../components/shared/KpiCard';
import ProgressBar from '../components/shared/ProgressBar';
import DrillDownButton from '../components/shared/DrillDownButton';
import LineChart from '../components/charts/LineChart';
import { useScenario } from '../hooks/useScenario';
import data from '../data/planning.json';

export default function PlanningHealth() {
  const { kpis, loadForecastAccuracy, derForecastVsActual, capexFlexibilityByYear, capexFlexibilityByCategory, projectPipeline, planUpdateTimeline, bcrByCategory } = data;
  const { sliders, updateSlider } = useScenario();

  const loadForecastData = {
    labels: loadForecastAccuracy.labels,
    datasets: [
      {
        label: 'Upper ±3% band',
        data: loadForecastAccuracy.actual.map(v => v * 1.03),
        borderColor: 'transparent',
        backgroundColor: 'rgba(136,135,128,0.12)',
        fill: '+1',
        pointRadius: 0
      },
      {
        label: 'Lower ±3% band',
        data: loadForecastAccuracy.actual.map(v => v * 0.97),
        borderColor: 'transparent',
        backgroundColor: 'transparent',
        fill: false,
        pointRadius: 0
      },
      {
        label: 'Actual peak load',
        data: loadForecastAccuracy.actual,
        borderColor: '#185FA5',
        fill: false,
      },
      {
        label: '5-yr prior forecast',
        data: loadForecastAccuracy.forecast,
        borderColor: '#D85A30',
        borderDash: [5, 5],
        fill: false,
      }
    ]
  };

  const derForecastData = {
    labels: derForecastVsActual.labels,
    datasets: [
      {
        label: 'Solar actual',
        data: derForecastVsActual.solarActual,
        borderColor: '#185FA5',
      },
      {
        label: 'Storage actual',
        data: derForecastVsActual.storageActual,
        borderColor: '#3B6D11',
      },
      {
        label: 'Combined forecast',
        data: derForecastVsActual.forecast,
        borderColor: '#888780',
        borderDash: [5, 5],
      }
    ]
  };

  // What-If logic
  const load = sliders.loadDeviation;
  const ev = sliders.evMultiplier;
  const infl = sliders.capexInflation;
  const regDelay = sliders.regDelay;

  const revisedCapex = +(26.5 + load * 0.18 + (ev - 1) * 1.4 + (infl - 3) / 100 * 26.5 * 0.6).toFixed(1);
  const rateBaseCagr = +(6.2 + (revisedCapex - 26.5) * 0.08).toFixed(1);
  const billImpact = +(2.1 + (revisedCapex - 26.5) * 0.06 + regDelay * 0.04).toFixed(1);
  const feedersAdded = Math.round(Math.max(0, (ev - 1) * 88 * 100 + load * 12));
  
  const slipScore = (infl / 15) * 0.4 + (regDelay / 18) * 0.4 + (Math.abs(load) / 3) * 0.2;
  const slipRisk = slipScore > 0.55 ? 'High' : slipScore > 0.3 ? 'Medium' : 'Low';
  
  const epsImpact = +((revisedCapex - 26.5) * 0.012).toFixed(1);

  return (
    <div>
      <div className="grid-4">
        <KpiCard label="Load forecast accuracy" value={kpis.loadForecastAccuracy.value + kpis.loadForecastAccuracy.unit} status={kpis.loadForecastAccuracy.status} subtext={`5-yr avg | Target: <±${kpis.loadForecastAccuracy.target}%`} />
        <KpiCard label="DER forecast accuracy" value={kpis.derForecastAccuracy.value + kpis.derForecastAccuracy.unit} status={kpis.derForecastAccuracy.status} subtext={kpis.derForecastAccuracy.detail} />
        <KpiCard label="Plan update cadence" value={kpis.planUpdateCadence.value} status={kpis.planUpdateCadence.status} subtext={`Last: ${kpis.planUpdateCadence.lastUpdate} | Next: ${kpis.planUpdateCadence.nextUpdate}`} />
        <KpiCard label="Scenario-to-decision time" value={`${kpis.scenarioDecisionTime.value} ${kpis.scenarioDecisionTime.unit}`} status={kpis.scenarioDecisionTime.status} subtext={`Target: <${kpis.scenarioDecisionTime.target} days | Prior: ${kpis.scenarioDecisionTime.prior} days`} />
        <KpiCard label="Projects in pipeline" value={kpis.pipelineProjects.value.toString()} status={kpis.pipelineProjects.status} subtext={`$${kpis.pipelineProjects.estimatedValue}${kpis.pipelineProjects.unit} estimated value`} />
        <KpiCard label="Capex flexibility index" value={`${kpis.capexFlexibility.value}%`} status={kpis.capexFlexibility.status} subtext={`Flexible | ${kpis.capexFlexibility.committed}% committed`} />
        <KpiCard label="Regulatory Lead Time" value="94 days" status="yellow" subtext="Target: <60 days" />
        <KpiCard label="Forecast Confidence" value="High" status="green" subtext="Based on Monte Carlo sim" />
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="card">
          <h3 className="text-lg">Load Forecast Accuracy (GW)</h3>
          <LineChart data={loadForecastData} height={240} options={{
            scales: { y: { min: 6.4, max: 7.6 } }
          }} />
        </div>
        <div className="card">
          <h3 className="text-lg">DER Forecast vs. Actual (MW)</h3>
          <LineChart data={derForecastData} height={220} />
        </div>
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="card">
          <h3 className="text-lg" style={{ marginBottom: '1.5rem' }}>Capex Flexibility Index</h3>
          <div style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Section A — By year (committed %)</h4>
            {capexFlexibilityByYear.map(item => (
              <ProgressBar key={item.year} label={item.year} value={item.committed} color={item.color} />
            ))}
          </div>
          <div>
            <h4 style={{ fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Section B — By category (committed %)</h4>
            {capexFlexibilityByCategory.map(item => (
              <ProgressBar key={item.category} label={item.category} value={item.committed} color={item.committed > 60 ? '#185FA5' : '#3B6D11'} />
            ))}
          </div>
          <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: 'var(--status-red)', fontWeight: 'bold' }}>
            2026 nearly fully locked — changes require regulatory approval.
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg" style={{ marginBottom: '1.5rem' }}>Project Pipeline Funnel</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {projectPipeline.map((phase, idx) => {
              const maxCount = projectPipeline[0].count;
              const widthPct = (phase.count / maxCount) * 100;
              return (
                <div key={idx} style={{ position: 'relative', width: '100%', height: '32px', backgroundColor: 'var(--border-light)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${widthPct}%`, height: '100%', backgroundColor: phase.color, position: 'absolute', left: 0, top: 0, transition: 'width 0.3s' }}></div>
                  <div style={{ position: 'absolute', width: '100%', height: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 1rem', color: widthPct > 50 ? 'white' : 'var(--text-primary)', zIndex: 1, fontSize: '0.875rem' }}>
                    <span style={{ fontWeight: 'bold' }}>{phase.phase}</span>
                    <span>
                      {phase.count} 
                      {phase.cycleDays && <span style={{ marginLeft: '0.5rem', opacity: 0.8 }}>| {phase.cycleDays} days</span>}
                      {phase.bottleneck && <span style={{ marginLeft: '0.5rem', color: '#FFF' }}>⚠ BOTTLENECK</span>}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: '1rem', fontSize: '0.875rem', color: 'var(--status-red)', fontWeight: 'bold' }}>
            Bottleneck: Regulatory/permits averaging 94 days (target: &lt;60).<br/>
            135 projects stalled — $2.1B at risk of slipping to next year.
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card" style={{ backgroundColor: 'var(--color-blue-50)' }}>
          <h3 className="text-lg" style={{ color: 'var(--color-blue-800)', marginBottom: '1rem' }}>Scenario Sensitivity</h3>
          <div className="grid-2" style={{ gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: 0 }}>
            <div>
              <div className="slider-group">
                <div className="slider-label"><span>Load growth dev.</span> <span>{load > 0 ? '+' : ''}{load.toFixed(1)}%</span></div>
                <input type="range" className="slider-input" min="-3" max="3" step="0.5" value={load} onChange={(e) => updateSlider('loadDeviation', e.target.value)} />
              </div>
              <div className="slider-group">
                <div className="slider-label"><span>EV adoption pace</span> <span>{ev.toFixed(1)}x</span></div>
                <input type="range" className="slider-input" min="0.5" max="2.0" step="0.1" value={ev} onChange={(e) => updateSlider('evMultiplier', e.target.value)} />
              </div>
              <div className="slider-group">
                <div className="slider-label"><span>Capex inflation</span> <span>{infl.toFixed(0)}%</span></div>
                <input type="range" className="slider-input" min="0" max="15" step="1" value={infl} onChange={(e) => updateSlider('capexInflation', e.target.value)} />
              </div>
              <div className="slider-group">
                <div className="slider-label"><span>Reg. approval delay</span> <span>{regDelay} mo</span></div>
                <input type="range" className="slider-input" min="0" max="18" step="3" value={regDelay} onChange={(e) => updateSlider('regDelay', e.target.value)} />
              </div>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <div style={{ padding: '0.75rem', backgroundColor: 'white', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Revised 5-yr capex</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>${revisedCapex}B</div>
              </div>
              <div style={{ padding: '0.75rem', backgroundColor: 'white', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Rate-base CAGR</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{rateBaseCagr}%</div>
              </div>
              <div style={{ padding: '0.75rem', backgroundColor: 'white', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Bill impact YoY</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{billImpact}%</div>
              </div>
              <div style={{ padding: '0.75rem', backgroundColor: 'white', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Feeder upgrades added</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{feedersAdded}</div>
              </div>
              <div style={{ padding: '0.75rem', backgroundColor: 'white', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Capex slip risk</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: slipRisk === 'High' ? 'var(--status-red)' : slipRisk === 'Medium' ? 'var(--status-yellow)' : 'var(--status-green)' }}>{slipRisk}</div>
              </div>
              <div style={{ padding: '0.75rem', backgroundColor: 'white', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>EPS impact</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: epsImpact < 0 ? 'var(--status-red)' : 'var(--status-green)' }}>{epsImpact > 0 ? '+' : ''}{epsImpact}%</div>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg" style={{ marginBottom: '1rem' }}>Plan Update Timeline</h3>
          <div style={{ position: 'relative', paddingLeft: '1.5rem', borderLeft: '2px solid var(--border-light)' }}>
            {planUpdateTimeline.map((item, idx) => (
              <div key={idx} style={{ position: 'relative', marginBottom: '1.5rem' }}>
                <div style={{ 
                  position: 'absolute', left: '-1.85rem', top: '4px', width: '12px', height: '12px', borderRadius: '50%', 
                  backgroundColor: item.status === 'completed' ? 'var(--status-green)' : item.status === 'upcoming' ? 'var(--status-yellow)' : '#185FA5' 
                }}></div>
                <div style={{ fontSize: '0.875rem', fontWeight: 'bold', color: 'var(--text-secondary)' }}>{item.date} — {item.status.toUpperCase()}</div>
                <div style={{ fontWeight: 'bold', marginTop: '0.25rem' }}>{item.title}</div>
                <div style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>{item.detail}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3 className="text-lg" style={{ marginBottom: '1rem' }}>Benefit-Cost Ratio by Category</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {bcrByCategory.map(item => {
            const width = Math.min(100, (item.bcr / 2.5) * 100);
            return (
              <div key={item.category} style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ width: '220px', fontSize: '0.875rem' }}>{item.category}</div>
                <div style={{ width: '40px', fontWeight: 'bold', fontSize: '0.875rem' }}>{item.bcr.toFixed(1)}x</div>
                <div style={{ flex: 1, backgroundColor: 'var(--border-light)', height: '24px', borderRadius: '4px', overflow: 'hidden', position: 'relative' }}>
                  <div style={{ width: `${width}%`, height: '100%', backgroundColor: item.status === 'green' ? '#3B6D11' : item.status === 'yellow' ? '#BA7517' : '#A32D2D' }}></div>
                </div>
                <div style={{ width: '24px', textAlign: 'right', fontWeight: 'bold', color: `var(--status-${item.status})` }}>
                  {item.status === 'green' ? '✓' : item.status === 'yellow' ? '⚠' : '✗'}
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: '1rem', fontSize: '0.875rem', fontWeight: 'bold', color: 'var(--text-secondary)' }}>
          BCR &lt;1.0 = regulatory disallowance risk.<br/>
          Flood hardening defended on resilience & equity grounds — not pure BCR.
        </div>
      </div>

      <div className="action-buttons">
        <DrillDownButton label="Resolve permitting bottleneck →" onClick={() => {}} />
        <DrillDownButton label="Full stress-test scenario →" onClick={() => {}} />
        <DrillDownButton label="Defend flood hardening BCR →" onClick={() => {}} />
        <DrillDownButton label="10-year horizon view →" onClick={() => {}} />
      </div>
    </div>
  );
}
