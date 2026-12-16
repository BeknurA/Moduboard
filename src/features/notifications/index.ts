import type { FeatureModule } from '@/shared/contracts/featureModule';
import { registerNotificationListeners } from './model/listeners';
import { notificationsSlice } from './model/notificationsSlice';
import { NotificationBell } from './ui/NotificationBell';
import { Toast } from './ui/Toast';

export const notificationsFeature: FeatureModule = {
  id: notificationsSlice.name,
  reducer: notificationsSlice.reducer,
  slots: { header: NotificationBell, overlay: Toast },
  registerListeners: registerNotificationListeners,
};
