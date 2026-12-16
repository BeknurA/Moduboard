import type { ThemePreference } from '@/shared/contracts/events';

export interface Settings {
  theme: ThemePreference;
  notifyOnCreated: boolean;
  notifyOnCompleted: boolean;
}
