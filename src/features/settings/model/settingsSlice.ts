import { createSlice } from '@reduxjs/toolkit';
import { preferencesChanged, sessionEnded } from '@/shared/contracts/events';
import { failed, idle, isCurrent, started, succeeded, type RequestState } from '@/shared/lib/requestState';
import { createAppAsyncThunk, orReject } from '@/shared/lib/store';
import { settingsApi } from '../api/settingsApi';
import type { Settings } from './types';

const initialState = {
  settings: null as Settings | null,
  load: idle as RequestState,
  save: idle as RequestState,
};

export const loadSettings = createAppAsyncThunk('settings/load', (_: void, api) =>
  orReject(async () => {
    const settings = await settingsApi(api.extra.http).get();
    api.dispatch(preferencesChanged(settings));
    return settings;
  }, api.rejectWithValue),
);

export const saveSettings = createAppAsyncThunk('settings/save', (next: Settings, api) =>
  orReject(async () => {
    const settings = await settingsApi(api.extra.http).save(next);
    api.dispatch(preferencesChanged(settings));
    return settings;
  }, api.rejectWithValue),
);

export const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadSettings.pending, (state, { meta }) => {
        state.load = started(meta.requestId);
      })
      .addCase(loadSettings.fulfilled, (state, { payload, meta }) => {
        if (!isCurrent(state.load, meta.requestId)) return;
        state.settings = payload;
        state.load = succeeded;
      })
      .addCase(loadSettings.rejected, (state, { payload, meta }) => {
        if (isCurrent(state.load, meta.requestId)) state.load = failed(payload);
      })
      .addCase(saveSettings.pending, (state, { meta }) => {
        state.save = started(meta.requestId);
      })
      .addCase(saveSettings.fulfilled, (state, { payload, meta }) => {
        if (!isCurrent(state.save, meta.requestId)) return;
        state.settings = payload;
        state.save = succeeded;
      })
      .addCase(saveSettings.rejected, (state, { payload, meta }) => {
        if (isCurrent(state.save, meta.requestId)) state.save = failed(payload);
      })
      .addCase(sessionEnded, () => initialState);
  },
  selectors: {
    selectSettings: (state) => state.settings,
    selectLoad: (state) => state.load,
    selectSave: (state) => state.save,
  },
});

export const settingsSelectors = settingsSlice.selectors;
