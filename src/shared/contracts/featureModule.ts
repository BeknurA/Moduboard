import type { Reducer } from '@reduxjs/toolkit';
import type { ComponentType } from 'react';
import type { StartListening } from '@/shared/lib/store';

export interface FeatureRoute {
  path: string;
  title: string;
  /** Dynamic import, so that the page is downloaded on first visit. */
  load: () => Promise<{ default: ComponentType }>;
  /** Position in the main navigation. Routes without it are reachable by link only. */
  navOrder?: number;
  icon?: ComponentType<{ size?: number }>;
}

/**
 * The contract between the app shell and a feature.
 * The shell knows nothing about a feature beyond this object.
 */
export interface FeatureModule {
  /** Key of the feature's slice in the store. */
  id: string;
  reducer: Reducer;
  routes?: FeatureRoute[];
  /** Widgets the feature adds to the shell. */
  slots?: { header?: ComponentType; overlay?: ComponentType };
  registerListeners?: (startListening: StartListening) => void;
}
