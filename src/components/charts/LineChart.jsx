import { Line } from 'react-chartjs-2';
import { defaultOptions } from './ChartSetup';

export default function LineChart({ data, options = {}, height = 280 }) {
  const chartOptions = {
    ...defaultOptions,
    ...options
  };

  return (
    <div style={{ height: `${height}px`, width: '100%' }}>
      <Line data={data} options={chartOptions} />
    </div>
  );
}
