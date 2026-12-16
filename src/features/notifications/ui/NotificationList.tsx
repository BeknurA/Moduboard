import { timeAgo } from '@/shared/lib/dates';
import { Button } from '@/shared/ui/Button';
import type { Notification } from '../model/types';
import styles from './notifications.module.css';

export function NotificationList({ items, onReadAll }: { items: Notification[]; onReadAll: () => void }) {
  if (items.length === 0) return <p className={styles.empty}>Nothing new yet.</p>;
  return (
    <>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.id} className={item.read ? '' : styles.unread}>
            <span>{item.text}</span>
            <time dateTime={item.createdAt}>{timeAgo(item.createdAt)}</time>
          </li>
        ))}
      </ul>
      {items.some((item) => !item.read) && <Button onClick={onReadAll}>Mark all as read</Button>}
    </>
  );
}
