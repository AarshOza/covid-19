import { useState } from 'react';
import { Button, ButtonGroup } from 'react-bootstrap';
import { CategoryScale, Chart, Filler, Legend, LinearScale, LineElement, PointElement, Tooltip } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { day } from './format.js';

Chart.register(CategoryScale, Filler, Legend, LinearScale, LineElement, PointElement, Tooltip);

const RANGES = { 'Past year': 52, 'Since 2020': Infinity };

export default function WeeklyChart({ weeks }) {
  const [range, setRange] = useState('Past year');
  const shown = weeks.slice(-RANGES[range]);
  const line = (label, key, color, axis) => ({
    label,
    data: shown.map((w) => w[key]),
    borderColor: color,
    backgroundColor: `${color}22`,
    fill: key === 'cases',
    pointRadius: 0,
    yAxisID: axis,
  });

  return (
    <section className="my-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <h2 className="h5 mb-0">New cases and deaths each week</h2>
        <ButtonGroup size="sm" aria-label="Chart range">
          {Object.keys(RANGES).map((name) => (
            <Button key={name} variant="outline-secondary" active={name === range} aria-pressed={name === range} onClick={() => setRange(name)}>
              {name}
            </Button>
          ))}
        </ButtonGroup>
      </div>
      <div className="chart">
        <Line
          aria-label="Line chart of weekly new cases and deaths"
          data={{ labels: shown.map((w) => day(w.date, 'short')), datasets: [line('Cases', 'cases', '#3333ff', 'y'), line('Deaths (right scale)', 'deaths', '#dc3545', 'deaths')] }}
          options={{
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            scales: { y: { beginAtZero: true }, deaths: { beginAtZero: true, position: 'right', grid: { display: false } } },
          }}
        />
      </div>
    </section>
  );
}
