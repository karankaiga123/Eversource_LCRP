import React, { useState, useEffect } from 'react';
import Layout from './components/layout/Layout';
import ExecutiveSummary from './pages/ExecutiveSummary';
import AssetReliability from './pages/AssetReliability';
import DERModernization from './pages/DERModernization';
import PlanningHealth from './pages/PlanningHealth';
import { FilterProvider } from './hooks/useFilters';
import './styles/variables.css';
import './styles/global.css';
import './styles/components.css';

function AppContent() {
  const [activePage, setActivePage] = useState('executive');

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '') || 'executive';
      setActivePage(hash);
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const getPageTitle = () => {
    switch (activePage) {
      case 'executive': return 'Executive Summary';
      case 'asset-reliability': return 'Asset & Reliability';
      case 'der-modernization': return 'DER Enablement & Grid Modernization';
      case 'planning-health': return 'Planning Health & Scenario Sensitivity';
      default: return 'Executive Summary';
    }
  };

  const renderPage = () => {
    switch (activePage) {
      case 'executive': return <ExecutiveSummary />;
      case 'asset-reliability': return <AssetReliability />;
      case 'der-modernization': return <DERModernization />;
      case 'planning-health': return <PlanningHealth />;
      default: return <ExecutiveSummary />;
    }
  };

  const title = getPageTitle();

  return (
    <Layout activePage={activePage} setActivePage={setActivePage} title={title}>
      {renderPage()}
    </Layout>
  );
}

function App() {
  return (
    <FilterProvider>
      <AppContent />
    </FilterProvider>
  );
}

export default App;
