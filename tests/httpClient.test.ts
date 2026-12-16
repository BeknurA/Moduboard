import { delay, http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { createHttpClient } from '@/shared/api/httpClient';
import { server } from './setup';

const BASE = 'http://localhost:5173/api';

function client(token: string | null = null) {
  const onUnauthorized = vi.fn();
  return {
    onUnauthorized,
    http: createHttpClient({ baseUrl: BASE, getToken: () => token, onUnauthorized, timeoutMs: 50 }),
  };
}

describe('HTTP client', () => {
  it('describes every kind of failure in the same form', async () => {
    server.use(
      http.get(`${BASE}/down`, () => HttpResponse.json({ message: 'Maintenance' }, { status: 503 })),
      http.get(`${BASE}/offline`, () => HttpResponse.error()),
      http.get(`${BASE}/hangs`, async () => {
        await delay(300);
        return HttpResponse.json({});
      }),
    );
    const api = client().http;
    await expect(api.get('/down')).rejects.toMatchObject({
      info: { kind: 'server', status: 503, message: 'Maintenance' },
    });
    await expect(api.get('/offline')).rejects.toMatchObject({ info: { kind: 'network' } });
    await expect(api.get('/hangs')).rejects.toMatchObject({ info: { kind: 'timeout' } });
  });

  it('reports an expired session, but not a wrong password', async () => {
    server.use(http.get(`${BASE}/private`, () => HttpResponse.json({}, { status: 401 })));

    const signedIn = client('old-token');
    await expect(signedIn.http.get('/private')).rejects.toMatchObject({ info: { kind: 'unauthorized' } });
    expect(signedIn.onUnauthorized).toHaveBeenCalledOnce();

    const signedOut = client(null);
    await expect(signedOut.http.get('/private')).rejects.toMatchObject({ info: { kind: 'unauthorized' } });
    expect(signedOut.onUnauthorized).not.toHaveBeenCalled();
  });
});
