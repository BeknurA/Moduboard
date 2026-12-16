import type { ApiErrorInfo } from '@/shared/api/apiError';

/**
 * One request is always in exactly one of four states. Because this is a union,
 * combinations such as "loading and failed" cannot be represented.
 */
export type RequestState =
  | { status: 'idle' }
  | { status: 'loading'; requestId: string }
  | { status: 'success' }
  | { status: 'error'; error: ApiErrorInfo };

export const idle: RequestState = { status: 'idle' };
export const succeeded: RequestState = { status: 'success' };

export const started = (requestId: string): RequestState => ({ status: 'loading', requestId });

export const failed = (error: ApiErrorInfo | undefined): RequestState => ({
  status: 'error',
  error: error ?? { kind: 'unknown', message: 'Something went wrong. Try again.' },
});

/** False for an answer to a request that a newer one, or a sign-out, has replaced. */
export const isCurrent = (state: RequestState, requestId: string): boolean =>
  state.status === 'loading' && state.requestId === requestId;
