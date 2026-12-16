export type ApiErrorKind =
  | 'network'
  | 'timeout'
  | 'cancelled'
  | 'unauthorized'
  | 'validation'
  | 'server'
  | 'unknown';

/** Serializable description of a failure. This is what the store keeps and the UI shows. */
export interface ApiErrorInfo {
  kind: ApiErrorKind;
  message: string;
  status?: number;
}

export class ApiError extends Error {
  readonly info: ApiErrorInfo;

  constructor(info: ApiErrorInfo) {
    super(info.message);
    this.name = 'ApiError';
    this.info = info;
  }
}

export function toApiErrorInfo(error: unknown): ApiErrorInfo {
  if (error instanceof ApiError) return error.info;
  return { kind: 'unknown', message: 'Something went wrong. Try again.' };
}
