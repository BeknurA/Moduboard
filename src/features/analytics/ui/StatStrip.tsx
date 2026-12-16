import type { AnalyticsSummary } from '../model/types';
import styles from './analytics.module.css';

export function StatStrip({ summary }: { summary: AnalyticsSummary }) {
  const [lastWeek, thisWeek] = summary.completedByWeek.slice(-2).map((week) => week.count);
  const open = summary.total - summary.completed;
  const figures = [
    { label: 'Open tasks', value: open, note: `in ${summary.byProject.length} projects` },
    { label: 'In progress or review', value: summary.inProgress, note: `${open - summary.inProgress} not started` },
    { label: 'Completed this week', value: thisWeek ?? 0, note: `${lastWeek ?? 0} last week` },
    { label: 'Overdue', value: summary.overdue, note: summary.overdue > 0 ? 'need a new date or help' : 'all on time' },
  ];
  return (
    <dl className={styles.stats}>
      {figures.map((figure) => (
        <div key={figure.label}>
          <dt>{figure.label}</dt>
          <dd>
            {figure.value} <small>{figure.note}</small>
          </dd>
        </div>
      ))}
    </dl>
  );
}
