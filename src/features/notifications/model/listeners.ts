import { sessionStarted } from '@/shared/contracts/events';
import type { StartListening } from '@/shared/lib/store';
import { loadNotifications } from './notificationsSlice';

export function registerNotificationListeners(startListening: StartListening): void {
  startListening({
    actionCreator: sessionStarted,
    effect: (_event, api) => void api.dispatch(loadNotifications()),
  });
}
