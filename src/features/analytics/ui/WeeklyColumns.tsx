import { useState } from 'react';
import { formatDay } from '@/shared/lib/dates';
import type { AnalyticsSummary } from '../model/types';
import styles from './analytics.module.css';

const WIDTH = 760;
const HEIGHT = 340;
const PLOT = { left: 28, right: 8, top: 20, bottom: 28 };
const BAR = 24;

/** Column with a rounded top and a square baseline. */
function columnPath(x: number, y: number, height: number): string {
  const r = Math.min(4, height);
  return `M${x},${y + height}V${y + r}Q${x},${y} ${x + r},${y}H${x + BAR - r}Q${x + BAR},${y} ${x + BAR},${y + r}V${y + height}Z`;
}

export function WeeklyColumns({ weeks }: { weeks: AnalyticsSummary['completedByWeek'] }) {
  const [active, setActive] = useState<number | null>(null);
  const peak = Math.max(1, ...weeks.map((week) => week.count));
  const step = Math.ceil(peak / 4);
  const top = step * Math.ceil(peak / step);
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);
  const plotHeight = HEIGHT - PLOT.top - PLOT.bottom;
  const band = (WIDTH - PLOT.left - PLOT.right) / weeks.length;
  const y = (value: number) => PLOT.top + plotHeight * (1 - value / top);

  return (
    <figure className={`${styles.panel} ${styles.chart}`}>
      <figcaption>
        <h2>Tasks completed per week</h2>
      </figcaption>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={weeks.map((week) => `Week of ${formatDay(week.weekStart)}: ${week.count}`).join('; ')}
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line
              x1={PLOT.left}
              x2={WIDTH - PLOT.right}
              y1={y(tick)}
              y2={y(tick)}
              className={tick === 0 ? styles.axis : styles.grid}
            />
            <text x={PLOT.left - 8} y={y(tick) + 4} textAnchor="end">
              {tick}
            </text>
          </g>
        ))}
        {weeks.map((week, i) => {
          const center = PLOT.left + band * (i + 0.5);
          return (
            <g key={week.weekStart} onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)}>
              <rect x={center - band / 2} y={PLOT.top} width={band} height={plotHeight} fill="transparent" />
              {week.count > 0 && (
                <path
                  d={columnPath(center - BAR / 2, y(week.count), y(0) - y(week.count))}
                  className={styles.done}
                  opacity={active === null || active === i ? 1 : 0.45}
                />
              )}
              {active === i && (
                <text x={center} y={y(week.count) - 6} textAnchor="middle" className={styles.value}>
                  {week.count}
                </text>
              )}
              {(weeks.length - 1 - i) % 2 === 0 && (
                <text x={center} y={HEIGHT - 8} textAnchor="middle">
                  {i === weeks.length - 1 ? 'This week' : formatDay(week.weekStart)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
