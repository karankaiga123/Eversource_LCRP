# Eversource LRCP Leadership Dashboard

This is a production-ready, interactive Long-Range Capital Planning (LRCP) Leadership Dashboard built for Eversource Energy's Distribution Engineering team.

## Architecture

This project is built using pure React 18 and Vite. It utilizes no external UI libraries, relying on raw CSS for design. 
Chart generation is handled exclusively by Chart.js (version 4.4) and `react-chartjs-2`.

The directory structure is organized into:
- `src/components/` - Reusable UI components including specific wrappers for Chart.js
- `src/data/` - Static mock JSON data driving the application
- `src/hooks/` - Custom React hooks for global filters and scenarios
- `src/pages/` - The four main dashboard pages
- `src/styles/` - The pure CSS design system, decoupled into variables, global rules, and component styles.

## Installation & Running

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the local development server:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```

## How to Swap in Real Data

All data used by the application is localized in `src/data/*.json`. 
To connect this application to a real backend, you can replace the `import` statements at the top of each page with `fetch` calls within `useEffect` hooks. For example:

```javascript
// Replace this:
// import data from '../data/executive.json';

// With this:
import { useState, useEffect } from 'react';

// Inside component:
const [data, setData] = useState(null);
useEffect(() => {
  fetch('https://api.eversource.com/lrcp/executive')
    .then(res => res.json())
    .then(setData);
}, []);

if (!data) return <div>Loading...</div>;
```

## Features
- **4 Pages**: Executive Summary, Asset & Reliability, DER Enablement, Planning Health
- **Interactive Scenarios**: Scenario toggle in DER page dynamically updates chart data and logic outputs.
- **Sliders**: The Planning Health page contains sensitivity sliders that recalculate 6 key financial metrics purely on the frontend.
- **Dark/Light Mode**: Toggle available in the sidebar. Theme handled fully via CSS variables.
- **Accessibility (a11y)**: Focus states, clear contrasts, semantic HTML elements, and hidden labels for selects.
