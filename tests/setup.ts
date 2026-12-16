import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest';
import { setupServer } from 'msw/node';
import { createDb } from '@/mocks/db';
import { createHandlers } from '@/mocks/handlers';
import { setMockMode } from '@/mocks/mode';

// Tests talk to the same mock backend as the application, through real fetch calls.
export const server = setupServer();

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
beforeEach(() => server.use(...createHandlers(createDb(), 0)));
afterEach(() => {
  cleanup();
  server.resetHandlers();
  setMockMode('normal');
  sessionStorage.clear();
  delete document.documentElement.dataset.theme;
});
afterAll(() => server.close());
