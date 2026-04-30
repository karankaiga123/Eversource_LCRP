import { Doughnut } from 'react-chartjs-2';
import { defaultOptions } from './ChartSetup';

export default function DoughnutChart({ data, options = {}, height = 280 }) {
  const chartOptions = {
    ...defaultOptions,
    plugins: {
      ...defaultOptions.plugins,
      legend: {
        position: 'right',
        labels: {
          usePointStyle: true,
          padding: 20
        }
      }
    },
    ...options
  };

  return (
    <div style={{ height: `${height}px`, width: '100%' }}>
      <Doughnut data={data} options={chartOptions} />
    </div>
  );
}
