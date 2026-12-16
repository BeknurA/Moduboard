import { SquareKanban } from 'lucide-react';
import type { FeatureModule } from '@/shared/contracts/featureModule';
import { tasksSlice } from './model/tasksSlice';

export const tasksFeature: FeatureModule = {
  id: tasksSlice.name,
  reducer: tasksSlice.reducer,
  routes: [{ path: 'tasks', title: 'Tasks', navOrder: 2, icon: SquareKanban, load: () => import('./ui/BoardPage') }],
};
