import { features as allFeatures } from '@/app/registry';
import { createServices } from '@/app/services';
import { createAppStore, type AppStore } from '@/app/store';
import { createMemoryTokenStorage } from '@/shared/api/tokenStorage';
import { sessionEnded } from '@/shared/contracts/events';
import type { FeatureModule } from '@/shared/contracts/featureModule';

export const TOKEN = 'mock-session-token';

/** A store wired exactly as in main.tsx, but with an in-memory token. */
export function createTestStore(options: { token?: string | null; features?: FeatureModule[] } = {}) {
  const { token = TOKEN, features = allFeatures } = options;
  const tokenStorage = createMemoryTokenStorage(token);
  const ref: { store?: AppStore } = {};
  const services = createServices({
    baseUrl: 'http://localhost:5173/api',
    tokenStorage,
    onSessionExpired: () => ref.store?.dispatch(sessionEnded({ reason: 'expired' })),
  });
  ref.store = createAppStore(features, services);
  return { store: ref.store, tokenStorage };
}

/** Reads state without spelling out its type: slices are reached through their selectors. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const read = <T,>(store: AppStore, selector: (state: any) => T): T => selector(store.getState());
