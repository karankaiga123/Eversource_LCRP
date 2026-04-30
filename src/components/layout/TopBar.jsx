import { useFilters } from '../../hooks/useFilters';
import { Bell, Mail, Search, RotateCcw } from 'lucide-react';

export default function TopBar({ title }) {
  const { filters, updateFilter } = useFilters();

  const resetFilters = () => {
    updateFilter('jurisdiction', 'all');
    updateFilter('year', '2027');
    updateFilter('scenario', 'base');
  };

  return (
    <header className="topbar">
      <div>
        <h1 className="topbar-title">{title}</h1>
      </div>
      
      <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
        <div className="topbar-filters">
          <label className="visually-hidden" htmlFor="filter-jurisdiction">Jurisdiction</label>
          <select 
            id="filter-jurisdiction"
            className="filter-select" 
            value={filters.jurisdiction} 
            onChange={(e) => updateFilter('jurisdiction', e.target.value)}
          >
            <option value="all">All (MA, CT, RI)</option>
            <option value="ma">Massachusetts</option>
            <option value="ct">Connecticut</option>
            <option value="ri">Rhode Island</option>
          </select>

          <label className="visually-hidden" htmlFor="filter-year">Year</label>
          <select 
            id="filter-year"
            className="filter-select" 
            value={filters.year} 
            onChange={(e) => updateFilter('year', e.target.value)}
          >
            <option value="2026">2026</option>
            <option value="2027">2027</option>
            <option value="2028">2028</option>
            <option value="2029">2029</option>
            <option value="2030">2030</option>
          </select>

          <label className="visually-hidden" htmlFor="filter-scenario">Scenario</label>
          <select 
            id="filter-scenario"
            className="filter-select" 
            value={filters.scenario} 
            onChange={(e) => updateFilter('scenario', e.target.value)}
          >
            <option value="base">Base Case</option>
            <option value="high">High-Growth EV</option>
            <option value="low">Low-Growth</option>
          </select>
          <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--border-light)', margin: '0 0.25rem' }}></div>
          <button className="icon-btn" style={{ width: '32px', height: '32px', border: 'none' }} aria-label="Reset Filters" onClick={resetFilters} title="Reset Filters">
            <RotateCcw size={16} />
          </button>
        </div>

        <div className="topbar-actions">
          <button className="icon-btn" aria-label="Search">
            <Search size={18} />
          </button>
          <button className="icon-btn" aria-label="Messages">
            <Mail size={18} />
          </button>
          <button className="icon-btn" aria-label="Notifications">
            <Bell size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
