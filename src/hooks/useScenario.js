import { useState } from 'react';

export function useScenario(initialTab = 'base') {
  const [activeTab, setActiveTab] = useState(initialTab);
  
  // Sliders for page 3/4
  const [sliders, setSliders] = useState({
    evMultiplier: 1.0,
    solarPace: 1.0,
    gridModCapex: 1.0,
    loadDeviation: 0.0,
    capexInflation: 3.0, // base 3%
    regDelay: 0
  });

  const updateSlider = (key, value) => {
    setSliders(prev => ({ ...prev, [key]: parseFloat(value) }));
  };

  return {
    activeTab,
    setActiveTab,
    sliders,
    updateSlider
  };
}
