import { Bar } from 'react-chartjs-2';
import { defaultOptions } from './ChartSetup';

export default function BarChart({ data, options = {}, height = 280 }) {
  const chartOptions = {
    ...defaultOptions,
    ...options
  };

  return (
    <div style={{ height: `${height}px`, width: '100%' }}>
      <Bar data={data} options={chartOptions} />
    </div>
  );
}
