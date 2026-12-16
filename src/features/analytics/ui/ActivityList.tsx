import { timeAgo } from '@/shared/lib/dates';
import { Avatar } from '@/shared/ui/Avatar';
import type { AnalyticsSummary } from '../model/types';
import styles from './analytics.module.css';

export function ActivityList({ activity }: { activity: AnalyticsSummary['activity'] }) {
  return (
    <section className={styles.panel}>
      <h2>Team activity</h2>
      <ul className={styles.rows}>
        {activity.map((event) => (
          <li key={event.id}>
            <Avatar name={event.person} />
            <div>
              <b>{event.person}</b> <em>{event.action}</em> {event.title}
              <small>
                <time dateTime={event.at}>{timeAgo(event.at)}</time>
              </small>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
