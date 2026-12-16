import { isAnyOf } from '@reduxjs/toolkit';
import { sessionEnded, taskCreated, taskDeleted, taskStatusChanged } from '@/shared/contracts/events';
import type { StartListening } from '@/shared/lib/store';
import { loadSummary } from './analyticsSlice';

const REFRESH_DELAY_MS = 300;

/**
 * Keeps the figures fresh without importing the tasks feature.
 * Several changes in a row cause one refresh: a newer event cancels the wait.
 * Signing out cancels it too.
 */
export function registerAnalyticsListeners(startListening: StartListening): void {
  startListening({
    matcher: isAnyOf(taskCreated, taskDeleted, taskStatusChanged, sessionEnded),
    effect: async (event, api) => {
      api.cancelActiveListeners();
      if (sessionEnded.match(event)) return;
      await api.delay(REFRESH_DELAY_MS);
      await api.dispatch(loadSummary());
    },
  });
}
