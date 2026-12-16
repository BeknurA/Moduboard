import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '@/shared/lib/store';
import { Button } from '@/shared/ui/Button';
import { notificationsSelectors, toastDismissed } from '../model/notificationsSlice';
import styles from './notifications.module.css';

const VISIBLE_MS = 4000;

export function Toast() {
  const dispatch = useAppDispatch();
  const toast = useSelector(notificationsSelectors.selectToast);
  const id = toast?.id;

  useEffect(() => {
    if (!id) return;
    const timer = setTimeout(() => dispatch(toastDismissed(id)), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [id, dispatch]);

  return (
    <div className={styles.toastRegion} role="status">
      {toast && (
        <div className={styles.toast}>
          <span>{toast.text}</span>
          <Button variant="quiet" onClick={() => dispatch(toastDismissed(toast.id))}>
            Close
          </Button>
        </div>
      )}
    </div>
  );
}
