import { LayoutDashboard } from 'lucide-react';
import type { FeatureModule } from '@/shared/contracts/featureModule';
import { analyticsSlice } from './model/analyticsSlice';
import { registerAnalyticsListeners } from './model/listeners';

export const analyticsFeature: FeatureModule = {
  id: analyticsSlice.name,
  reducer: analyticsSlice.reducer,
  routes: [{ path: 'dashboard', title: 'Dashboard', navOrder: 1, icon: LayoutDashboard, load: () => import('./ui/DashboardPage') }],
  registerListeners: registerAnalyticsListeners,
};
