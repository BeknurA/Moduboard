import { createSlice } from '@reduxjs/toolkit';
import { sessionEnded } from '@/shared/contracts/events';
import { failed, idle, isCurrent, started, succeeded, type RequestState } from '@/shared/lib/requestState';
import { createAppAsyncThunk, orReject } from '@/shared/lib/store';
import { analyticsApi } from '../api/analyticsApi';
import type { AnalyticsSummary } from './types';

const initialState = {
  summary: null as AnalyticsSummary | null,
  load: idle as RequestState,
};

export const loadSummary = createAppAsyncThunk('analytics/loadSummary', (_: void, api) =>
  orReject(() => analyticsApi(api.extra.http).getSummary(), api.rejectWithValue),
);

export const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadSummary.pending, (state, { meta }) => {
        state.load = started(meta.requestId);
      })
      .addCase(loadSummary.fulfilled, (state, { payload, meta }) => {
        if (!isCurrent(state.load, meta.requestId)) return;
        state.summary = payload;
        state.load = succeeded;
      })
      .addCase(loadSummary.rejected, (state, { payload, meta }) => {
        if (isCurrent(state.load, meta.requestId)) state.load = failed(payload);
      })
      .addCase(sessionEnded, () => initialState);
  },
  selectors: {
    selectSummary: (state) => state.summary,
    selectLoad: (state) => state.load,
  },
});

export const analyticsSelectors = analyticsSlice.selectors;
