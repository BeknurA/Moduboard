import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { restoreSession } from '@/features/auth';
import { browserTokenStorage } from '@/shared/api/tokenStorage';
import { sessionEnded } from '@/shared/contracts/events';
import { App } from './App';
import { features } from './registry';
import { createAppRouter } from './router';
import { createServices } from './services';
import { createAppStore, type AppStore } from './store';
import '@fontsource-variable/onest';
import './theme.css';

async function start() {
  if (import.meta.env.VITE_USE_MOCKS !== 'false') {
    const { startMockApi } = await import('@/mocks/browser');
    await startMockApi();
  }

  // The HTTP client reports an expired session to the store, and the store needs the client.
  const ref: { store?: AppStore } = {};
  const services = createServices({
    baseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api',
    tokenStorage: browserTokenStorage,
    onSessionExpired: () => ref.store?.dispatch(sessionEnded({ reason: 'expired' })),
  });
  const store = createAppStore(features, services);
  ref.store = store;

  void store.dispatch(restoreSession());

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App store={store} router={createAppRouter(features)} />
    </StrictMode>,
  );
}

void start();
