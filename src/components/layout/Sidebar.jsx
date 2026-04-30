import { PieChart, Activity, Zap, TrendingUp } from 'lucide-react';

export default function Sidebar({ activePage, setActivePage, isCollapsed, toggleSidebar }) {
  const links = [
    { id: 'executive', label: 'Executive Summary', icon: <PieChart size={20} /> },
    { id: 'asset-reliability', label: 'Asset & Reliability', icon: <Activity size={20} /> },
    { id: 'der-modernization', label: 'DER & Modernization', icon: <Zap size={20} /> },
    { id: 'planning-health', label: 'Planning Health', icon: <TrendingUp size={20} /> }
  ];

  return (
    <nav className={`sidebar ${isCollapsed ? 'collapsed' : ''}`} aria-label="Main Navigation">
      <div className="sidebar-header">
        {!isCollapsed && <span>LRCP Dashboard</span>}
        <button onClick={toggleSidebar} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-primary)' }} aria-label={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}>
          {isCollapsed ? '▶' : '◀'}
        </button>
      </div>
      
      <div className="sidebar-nav">
        {links.map(link => (
          <a
            key={link.id}
            href={`#${link.id}`}
            className={`sidebar-link ${activePage === link.id ? 'active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              window.location.hash = link.id;
              setActivePage(link.id);
            }}
          >
            <span className="sidebar-link-icon" aria-hidden="true">{link.icon}</span>
            <span className="sidebar-link-text">{link.label}</span>
          </a>
        ))}
      </div>

      <div className="sidebar-footer">
        <div style={{ textAlign: 'center' }}>Last updated:<br/>Apr 29, 2026</div>
      </div>
    </nav>
  );
}
