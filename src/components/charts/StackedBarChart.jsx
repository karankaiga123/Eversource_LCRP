import { Bar } from 'react-chartjs-2';
import { defaultOptions } from './ChartSetup';

export default function StackedBarChart({ data, options = {}, height = 220 }) {
  const chartOptions = {
    ...defaultOptions,
    scales: {
      x: {
        stacked: true,
      },
      y: {
        stacked: true,
      }
    },
    ...options
  };

  return (
    <div style={{ height: `${height}px`, width: '100%' }}>
      <Bar data={data} options={chartOptions} />
    </div>
  );
}
