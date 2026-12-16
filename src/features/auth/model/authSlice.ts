import { createSlice } from '@reduxjs/toolkit';
import { sessionEnded, sessionStarted } from '@/shared/contracts/events';
import { failed, idle, isCurrent, started, succeeded, type RequestState } from '@/shared/lib/requestState';
import { createAppAsyncThunk, orReject, type AppDispatch, type Services } from '@/shared/lib/store';
import { authApi } from '../api/authApi';
import type { Credentials, User } from './types';

export type SessionStatus = 'restoring' | 'signed_out' | 'signed_in';

interface AuthState {
  session: SessionStatus;
  user: User | null;
  /** Why the previous session ended, shown on the sign-in page. */
  endedBecause: 'signed_out' | 'expired' | null;
  signIn: RequestState;
  saveProfile: RequestState;
}

const initialState: AuthState = {
  session: 'restoring',
  user: null,
  endedBecause: null,
  signIn: idle,
  saveProfile: idle,
};

export const signIn = createAppAsyncThunk('auth/signIn', (credentials: Credentials, api) =>
  orReject(async () => {
    const { token, user } = await authApi(api.extra.http).signIn(credentials);
    api.extra.tokenStorage.set(token);
    api.dispatch(sessionStarted({ userId: user.id, name: user.name }));
    return user;
  }, api.rejectWithValue),
);

/** Runs once at start-up: turns a stored token back into a session. */
export const restoreSession = createAppAsyncThunk('auth/restore', async (_: void, api) => {
  if (!api.extra.tokenStorage.get()) return null;
  return orReject(async () => {
    const user = await authApi(api.extra.http).getProfile();
    api.dispatch(sessionStarted({ userId: user.id, name: user.name }));
    return user;
  }, api.rejectWithValue);
});

export const saveProfile = createAppAsyncThunk(
  'auth/saveProfile',
  (changes: Pick<User, 'name' | 'position'>, api) =>
    orReject(() => authApi(api.extra.http).updateProfile(changes), api.rejectWithValue),
);

export const signOut = () => (dispatch: AppDispatch, _getState: unknown, services: Services) => {
  services.tokenStorage.clear();
  dispatch(sessionEnded({ reason: 'signed_out' }));
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(signIn.pending, (state, { meta }) => {
        state.signIn = started(meta.requestId);
      })
      .addCase(signIn.fulfilled, (state, { payload, meta }) => {
        if (!isCurrent(state.signIn, meta.requestId)) return;
        state.session = 'signed_in';
        state.user = payload;
        state.endedBecause = null;
        state.signIn = succeeded;
      })
      .addCase(signIn.rejected, (state, { payload, meta }) => {
        if (isCurrent(state.signIn, meta.requestId)) state.signIn = failed(payload);
      })
      .addCase(restoreSession.fulfilled, (state, { payload }) => {
        state.session = payload ? 'signed_in' : 'signed_out';
        state.user = payload;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.session = 'signed_out';
      })
      .addCase(saveProfile.pending, (state, { meta }) => {
        state.saveProfile = started(meta.requestId);
      })
      .addCase(saveProfile.fulfilled, (state, { payload, meta }) => {
        if (!isCurrent(state.saveProfile, meta.requestId)) return;
        state.user = payload;
        state.saveProfile = succeeded;
      })
      .addCase(saveProfile.rejected, (state, { payload, meta }) => {
        if (isCurrent(state.saveProfile, meta.requestId)) state.saveProfile = failed(payload);
      })
      .addCase(sessionEnded, (_state, { payload }) => ({
        ...initialState,
        session: 'signed_out',
        endedBecause: payload.reason,
      }));
  },
  selectors: {
    selectSession: (state) => state.session,
    selectUser: (state) => state.user,
    selectEndedBecause: (state) => state.endedBecause,
    selectSignIn: (state) => state.signIn,
    selectSaveProfile: (state) => state.saveProfile,
  },
});

export const authSelectors = authSlice.selectors;
