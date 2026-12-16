import {
  createAsyncThunk,
  type ThunkDispatch,
  type TypedStartListening,
  type UnknownAction,
} from '@reduxjs/toolkit';
import { useDispatch } from 'react-redux';
import { toApiErrorInfo, type ApiErrorInfo } from '@/shared/api/apiError';
import type { HttpClient } from '@/shared/api/httpClient';
import type { TokenStorage } from '@/shared/api/tokenStorage';

/**
 * Dependencies injected into every thunk and listener.
 * The app layer passes real implementations, tests pass fakes.
 */
export interface Services {
  http: HttpClient;
  tokenStorage: TokenStorage;
}

/*
 * The root state is `unknown` on purpose: features read the store only through
 * their own slice selectors, so nobody needs to import a RootState type.
 */
export type AppDispatch = ThunkDispatch<unknown, Services, UnknownAction>;
export type StartListening = TypedStartListening<unknown, AppDispatch, Services>;

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();

export const createAppAsyncThunk = createAsyncThunk.withTypes<{
  dispatch: AppDispatch;
  extra: Services;
  rejectValue: ApiErrorInfo;
}>();

/** Runs a request inside a thunk and turns any failure into a typed rejected action. */
export async function orReject<T, R>(
  run: () => Promise<T>,
  rejectWithValue: (error: ApiErrorInfo) => R,
): Promise<T | R> {
  try {
    return await run();
  } catch (error) {
    return rejectWithValue(toApiErrorInfo(error));
  }
}
