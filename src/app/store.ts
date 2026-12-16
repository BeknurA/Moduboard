import { combineReducers, configureStore, createListenerMiddleware } from '@reduxjs/toolkit';
import { sessionEnded } from '@/shared/contracts/events';
import type { FeatureModule } from '@/shared/contracts/featureModule';
import type { AppDispatch, Services, StartListening } from '@/shared/lib/store';

/** Composition root of the state layer: assembles the store from feature modules and injects services. */
export function createAppStore(features: FeatureModule[], services: Services) {
  const listeners = createListenerMiddleware({ extra: services });
  const reducer = combineReducers(Object.fromEntries(features.map((feature) => [feature.id, feature.reducer])));

  const store = configureStore({
    reducer,
    middleware: (getDefault) => getDefault({ thunk: { extraArgument: services } }).prepend(listeners.middleware),
  });

  // An answer that arrives after sign-out would otherwise be shown to the next user.
  listeners.startListening({
    actionCreator: sessionEnded,
    effect: () => services.http.cancelAll(),
  });
  for (const feature of features) {
    feature.registerListeners?.(listeners.startListening as unknown as StartListening);
  }
  return store as typeof store & { dispatch: AppDispatch };
}

export type AppStore = ReturnType<typeof createAppStore>;
