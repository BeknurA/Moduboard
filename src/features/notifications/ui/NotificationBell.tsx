import { Bell } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '@/shared/lib/store';
import { AsyncView } from '@/shared/ui/AsyncView';
import { Button } from '@/shared/ui/Button';
import { allRead, loadNotifications, notificationsSelectors } from '../model/notificationsSlice';
import { NotificationList } from './NotificationList';
import styles from './notifications.module.css';

/** Container placed in the shell header through the feature's `header` slot. */
export function NotificationBell() {
  const dispatch = useAppDispatch();
  const items = useSelector(notificationsSelectors.selectItems);
  const load = useSelector(notificationsSelectors.selectLoad);
  const unread = useSelector(notificationsSelectors.selectUnreadCount);
  const [isOpen, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const closeOutside = (event: MouseEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  return (
    <div className={styles.bell} ref={root}>
      <Button
        variant="quiet"
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
        aria-expanded={isOpen}
        onClick={() => setOpen(!isOpen)}
      >
        <Bell size={20} aria-hidden="true" />
        {unread > 0 && <span className={styles.badge}>{unread}</span>}
      </Button>
      {isOpen && (
        <div className={styles.panel}>
          <h2>Notifications</h2>
          <AsyncView
            request={load}
            hasData={load.status === 'success' || items.length > 0}
            loadingLabel="Loading notifications…"
            onRetry={() => void dispatch(loadNotifications())}
          >
            <NotificationList items={items} onReadAll={() => dispatch(allRead())} />
          </AsyncView>
        </div>
      )}
    </div>
  );
}
