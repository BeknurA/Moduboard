import { setupWorker } from 'msw/browser';
import { createDb } from './db';
import { createHandlers } from './handlers';

export async function startMockApi(): Promise<void> {
  await setupWorker(...createHandlers(createDb(), 400)).start({
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
    onUnhandledRequest: 'bypass',
    quiet: true,
  });
}
