import { preferencesChanged, sessionStarted } from '@/shared/contracts/events';
import type { StartListening } from '@/shared/lib/store';
import { loadSettings } from './settingsSlice';

export function registerSettingsListeners(startListening: StartListening): void {
  startListening({
    actionCreator: sessionStarted,
    effect: (_event, api) => void api.dispatch(loadSettings()),
  });
  startListening({
    actionCreator: preferencesChanged,
    effect: ({ payload }) => {
      if (payload.theme === 'system') delete document.documentElement.dataset.theme;
      else document.documentElement.dataset.theme = payload.theme;
    },
  });
}
