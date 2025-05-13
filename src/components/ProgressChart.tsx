// src/components/ProgressChart.tsx
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import { Progress } from '../types';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

interface Props {
  progress: Progress[];
}

const ProgressChart: React.FC<Props> = ({ progress }) => {
  const data = {
    labels: progress.map((p) => p.category.name),
    datasets: [
      {
        label: 'Progreso (%)',
        data: progress.map((p) => p.score),
        borderColor: 'rgba(75, 192, 192, 1)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        fill: true,
      },
    ],
  };

  return (
    <div className="progress-chart">
      <Line data={data} options={{ responsive: true }} />
    </div>
  );
};

export default ProgressChart;