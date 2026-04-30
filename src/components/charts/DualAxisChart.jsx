import { Line } from 'react-chartjs-2';
import { defaultOptions } from './ChartSetup';

export default function DualAxisChart({ data, options = {}, height = 240 }) {
  const chartOptions = {
    ...defaultOptions,
    scales: {
      y: {
        type: 'linear',
        display: true,
        position: 'left',
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        grid: {
          drawOnChartArea: false,
        },
      },
    },
    ...options
  };

  return (
    <div style={{ height: `${height}px`, width: '100%' }}>
      <Line data={data} options={chartOptions} />
    </div>
  );
}
