import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { preferencesChanged, sessionEnded, taskCreated, taskStatusChanged } from '@/shared/contracts/events';
import { failed, idle, isCurrent, started, succeeded, type RequestState } from '@/shared/lib/requestState';
import { createAppAsyncThunk, orReject } from '@/shared/lib/store';
import { notificationsApi } from '../api/notificationsApi';
import type { Notification } from './types';

interface NotificationsState {
  /** Newest first. */
  items: Notification[];
  /** Ids of notifications currently shown as toasts. */
  toasts: string[];
  enabled: { created: boolean; completed: boolean };
  load: RequestState;
}

const initialState: NotificationsState = {
  items: [],
  toasts: [],
  enabled: { created: true, completed: true },
  load: idle,
};

export const loadNotifications = createAppAsyncThunk('notifications/load', (_: void, api) =>
  orReject(() => notificationsApi(api.extra.http).list(), api.rejectWithValue),
);

function announce(state: NotificationsState, meta: { eventId: string; occurredAt: string }, text: string) {
  state.items.unshift({ id: meta.eventId, text, createdAt: meta.occurredAt, read: false });
  state.toasts.push(meta.eventId);
}

export const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    toastDismissed: (state, { payload }: PayloadAction<string>) => {
      state.toasts = state.toasts.filter((id) => id !== payload);
    },
    allRead: (state) => {
      for (const item of state.items) item.read = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadNotifications.pending, (state, { meta }) => {
        state.load = started(meta.requestId);
      })
      .addCase(loadNotifications.fulfilled, (state, { payload, meta }) => {
        if (!isCurrent(state.load, meta.requestId)) return;
        // Keep notifications raised in this session while the request was running.
        const fromServer = new Set(payload.map((item) => item.id));
        state.items = [...state.items.filter((item) => !fromServer.has(item.id)), ...payload];
        state.load = succeeded;
      })
      .addCase(loadNotifications.rejected, (state, { payload, meta }) => {
        if (isCurrent(state.load, meta.requestId)) state.load = failed(payload);
      })

      // Reactions to other features, received as domain events.
      .addCase(taskCreated, (state, { payload, meta }) => {
        if (state.enabled.created) announce(state, meta, `New task: ${payload.title}`);
      })
      .addCase(taskStatusChanged, (state, { payload, meta }) => {
        if (payload.to === 'done' && state.enabled.completed) announce(state, meta, `Completed: ${payload.title}`);
      })
      .addCase(preferencesChanged, (state, { payload }) => {
        state.enabled = { created: payload.notifyOnCreated, completed: payload.notifyOnCompleted };
      })
      .addCase(sessionEnded, () => initialState);
  },
  selectors: {
    selectItems: (state) => state.items,
    selectLoad: (state) => state.load,
    selectUnreadCount: (state) => state.items.filter((item) => !item.read).length,
    /** The oldest waiting toast; the others wait their turn. */
    selectToast: (state) => state.items.find((item) => item.id === state.toasts[0]) ?? null,
  },
});

export const notificationsSelectors = notificationsSlice.selectors;
export const { toastDismissed, allRead } = notificationsSlice.actions;
