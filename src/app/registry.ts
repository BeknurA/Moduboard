import { analyticsFeature } from '@/features/analytics';
import { authFeature } from '@/features/auth';
import { notificationsFeature } from '@/features/notifications';
import { settingsFeature } from '@/features/settings';
import { tasksFeature } from '@/features/tasks';
import type { FeatureModule } from '@/shared/contracts/featureModule';

/** The list of installed features. Adding or removing one is a change in this file only. */
export const features: FeatureModule[] = [
  tasksFeature,
  analyticsFeature,
  notificationsFeature,
  settingsFeature,
  authFeature,
];
