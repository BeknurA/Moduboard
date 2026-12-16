import { Avatar } from '@/shared/ui/Avatar';
import type { AnalyticsSummary } from '../model/types';
import styles from './analytics.module.css';

export function WorkloadBars({ people }: { people: AnalyticsSummary['workload'] }) {
  const longest = Math.max(1, ...people.map((person) => person.open));
  return (
    <section className={styles.panel}>
      <h2>Open tasks by person</h2>
      <ul className={styles.people}>
        {people.map((person) => (
          <li key={person.name}>
            <Avatar name={person.name} />
            <div>
              <span className={styles.barLabel}>
                {person.name}
                <span>
                  {person.open}
                  {person.overdue > 0 && <span className={styles.late}> ({person.overdue} overdue)</span>}
                </span>
              </span>
              <div className={styles.track} aria-hidden="true">
                <span className={styles.doneFill} style={{ width: `${(person.open / longest) * 100}%` }} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
