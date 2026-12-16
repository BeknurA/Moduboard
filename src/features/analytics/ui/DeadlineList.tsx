import { formatDay, localDate } from '@/shared/lib/dates';
import { ProjectLabel } from '@/shared/ui/ProjectLabel';
import type { AnalyticsSummary } from '../model/types';
import styles from './analytics.module.css';

export function DeadlineList({ deadlines }: { deadlines: AnalyticsSummary['deadlines'] }) {
  const today = localDate();
  return (
    <section className={styles.panel}>
      <h2>Nearest deadlines</h2>
      {deadlines.length === 0 && <p className={styles.note}>No open tasks.</p>}
      <ul className={styles.rows}>
        {deadlines.map((task) => (
          <li key={task.id}>
            <div>
              {task.title}
              <small>
                <ProjectLabel name={task.project} color={task.color} />
              </small>
            </div>
            <time dateTime={task.dueDate} className={task.dueDate < today ? styles.late : ''}>
              {task.dueDate === today ? 'Today' : formatDay(task.dueDate)}
            </time>
          </li>
        ))}
      </ul>
    </section>
  );
}
