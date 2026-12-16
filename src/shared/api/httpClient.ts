import { ApiError, type ApiErrorKind } from './apiError';

export interface HttpClient {
  get<T>(path: string): Promise<T>;
  post<T>(path: string, body?: unknown): Promise<T>;
  put<T>(path: string, body: unknown): Promise<T>;
  patch<T>(path: string, body: unknown): Promise<T>;
  delete(path: string): Promise<void>;
  /** Stops every running request, so that no late answer reaches the application. */
  cancelAll(): void;
}

export interface HttpClientOptions {
  baseUrl: string;
  getToken: () => string | null;
  /** Called when a request that carried a token is answered with 401. */
  onUnauthorized: () => void;
  timeoutMs?: number;
}

/**
 * The only place in the application that calls fetch.
 * Every failure leaves this function as an ApiError, whatever its origin.
 */
export function createHttpClient(options: HttpClientOptions): HttpClient {
  const { baseUrl, getToken, onUnauthorized, timeoutMs = 10_000 } = options;
  const running = new Set<AbortController>();

  async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const token = getToken();
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;

    const controller = new AbortController();
    const timer = setTimeout(
      () => controller.abort(new ApiError({ kind: 'timeout', message: 'The server took too long to answer.' })),
      timeoutMs,
    );
    running.add(controller);

    try {
      const response = await fetch(`${baseUrl}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      });
      if (!response.ok) {
        if (response.status === 401 && token) onUnauthorized();
        throw await toHttpError(response);
      }
      return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (controller.signal.aborted) throw controller.signal.reason;
      throw new ApiError({ kind: 'network', message: 'Could not reach the server. Check the connection.' });
    } finally {
      clearTimeout(timer);
      running.delete(controller);
    }
  }

  return {
    get: (path) => request('GET', path),
    post: (path, body) => request('POST', path, body),
    put: (path, body) => request('PUT', path, body),
    patch: (path, body) => request('PATCH', path, body),
    delete: (path) => request('DELETE', path),
    cancelAll: () => {
      for (const controller of running) {
        controller.abort(new ApiError({ kind: 'cancelled', message: 'The request was cancelled.' }));
      }
    },
  };
}

async function toHttpError(response: Response): Promise<ApiError> {
  const body = (await response.json().catch(() => null)) as { message?: string } | null;
  return new ApiError({
    kind: kindOf(response.status),
    status: response.status,
    message: body?.message ?? `The request failed with status ${response.status}.`,
  });
}

function kindOf(status: number): ApiErrorKind {
  if (status === 401) return 'unauthorized';
  if (status === 400 || status === 422) return 'validation';
  if (status >= 500) return 'server';
  return 'unknown';
}
