import { SlidersHorizontal } from 'lucide-react';
import type { FeatureModule } from '@/shared/contracts/featureModule';
import { registerSettingsListeners } from './model/listeners';
import { settingsSlice } from './model/settingsSlice';

export const settingsFeature: FeatureModule = {
  id: settingsSlice.name,
  reducer: settingsSlice.reducer,
  routes: [{ path: 'settings', title: 'Settings', navOrder: 3, icon: SlidersHorizontal, load: () => import('./ui/SettingsPage') }],
  registerListeners: registerSettingsListeners,
};
