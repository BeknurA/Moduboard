import type { FeatureModule } from '@/shared/contracts/featureModule';
import { authSlice } from './model/authSlice';
import { UserMenu } from './ui/UserMenu';

export const authFeature: FeatureModule = {
  id: authSlice.name,
  reducer: authSlice.reducer,
  routes: [{ path: 'profile', title: 'Profile', load: () => import('./ui/ProfilePage') }],
  slots: { header: UserMenu },
};

// The session guards the whole application, so the shell uses these two directly.
export { AuthGate } from './ui/AuthGate';
export { restoreSession } from './model/authSlice';
