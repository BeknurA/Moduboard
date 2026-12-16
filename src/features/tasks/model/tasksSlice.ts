import { createEntityAdapter, createSlice } from '@reduxjs/toolkit';
import type { ApiErrorInfo } from '@/shared/api/apiError';
import { sessionEnded, taskCreated, taskDeleted, taskStatusChanged } from '@/shared/contracts/events';
import { failed, idle, isCurrent, started, succeeded, type RequestState } from '@/shared/lib/requestState';
import { createAppAsyncThunk, orReject } from '@/shared/lib/store';
import { tasksApi } from '../api/tasksApi';
import type { NewTask, Project, Task, TaskStatus } from './types';

const tasksAdapter = createEntityAdapter<Task>();

/** A status change that is on screen but not yet confirmed by the server. */
interface PendingMove {
  requestId: string;
  to: TaskStatus;
  confirmedStatus: TaskStatus;
}

const initialState = {
  tasks: tasksAdapter.getInitialState(),
  projects: [] as Project[],
  load: idle as RequestState,
  create: idle as RequestState,
  pendingMoves: {} as Record<string, PendingMove>,
  /** Task id -> id of the request that deletes it. */
  pendingDeletes: {} as Record<string, string>,
  /** Last failed change of an existing task. */
  changeError: null as ApiErrorInfo | null,
};

export const loadBoard = createAppAsyncThunk('tasks/loadBoard', (_: void, api) =>
  orReject(async () => {
    const tasks = tasksApi(api.extra.http);
    const [projects, items] = await Promise.all([tasks.listProjects(), tasks.listTasks()]);
    return { projects, items };
  }, api.rejectWithValue),
);

export const createTask = createAppAsyncThunk('tasks/create', (draft: NewTask, api) =>
  orReject(async () => {
    const task = await tasksApi(api.extra.http).createTask(draft);
    api.dispatch(taskCreated({ taskId: task.id, title: task.title }));
    return task;
  }, api.rejectWithValue),
);

export const moveTask = createAppAsyncThunk(
  'tasks/move',
  ({ task, to }: { task: Task; to: TaskStatus }, api) =>
    orReject(async () => {
      const saved = await tasksApi(api.extra.http).changeStatus(task.id, to);
      api.dispatch(taskStatusChanged({ taskId: task.id, title: task.title, from: task.status, to }));
      return saved;
    }, api.rejectWithValue),
);

export const deleteTask = createAppAsyncThunk('tasks/delete', (taskId: string, api) =>
  orReject(async () => {
    await tasksApi(api.extra.http).deleteTask(taskId);
    api.dispatch(taskDeleted({ taskId }));
    return taskId;
  }, api.rejectWithValue),
);

export const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    changeErrorDismissed: (state) => {
      state.changeError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadBoard.pending, (state, { meta }) => {
        state.load = started(meta.requestId);
      })
      .addCase(loadBoard.fulfilled, (state, { payload, meta }) => {
        if (!isCurrent(state.load, meta.requestId)) return;
        tasksAdapter.setAll(state.tasks, payload.items);
        state.projects = payload.projects;
        // Cards that are still being moved stay where the user put them.
        for (const [id, move] of Object.entries(state.pendingMoves)) {
          const task = state.tasks.entities[id];
          if (!task) continue;
          move.confirmedStatus = task.status;
          task.status = move.to;
        }
        state.load = succeeded;
      })
      .addCase(loadBoard.rejected, (state, { payload, meta }) => {
        if (isCurrent(state.load, meta.requestId)) state.load = failed(payload);
      })

      .addCase(createTask.pending, (state, { meta }) => {
        state.create = started(meta.requestId);
      })
      .addCase(createTask.fulfilled, (state, { payload, meta }) => {
        if (!isCurrent(state.create, meta.requestId)) return;
        tasksAdapter.addOne(state.tasks, payload);
        state.create = succeeded;
      })
      .addCase(createTask.rejected, (state, { payload, meta }) => {
        if (isCurrent(state.create, meta.requestId)) state.create = failed(payload);
      })

      /*
       * Optimistic move. The card changes column at once; the last status the
       * server confirmed is kept aside. Only the newest request for a card may
       * settle it, so two quick moves cannot overwrite each other.
       */
      .addCase(moveTask.pending, (state, { meta }) => {
        const { task, to } = meta.arg;
        const current = state.tasks.entities[task.id];
        if (!current) return;
        state.pendingMoves[task.id] = {
          requestId: meta.requestId,
          to,
          confirmedStatus: state.pendingMoves[task.id]?.confirmedStatus ?? current.status,
        };
        current.status = to;
        state.changeError = null;
      })
      .addCase(moveTask.fulfilled, (state, { payload, meta }) => {
        const pending = state.pendingMoves[payload.id];
        if (!pending) return;
        if (pending.requestId !== meta.requestId) {
          pending.confirmedStatus = payload.status;
          return;
        }
        tasksAdapter.upsertOne(state.tasks, payload);
        delete state.pendingMoves[payload.id];
      })
      .addCase(moveTask.rejected, (state, { payload, meta }) => {
        const { id } = meta.arg.task;
        const pending = state.pendingMoves[id];
        if (pending?.requestId !== meta.requestId) return;
        tasksAdapter.updateOne(state.tasks, { id, changes: { status: pending.confirmedStatus } });
        delete state.pendingMoves[id];
        state.changeError = payload ?? null;
      })

      .addCase(deleteTask.pending, (state, { meta }) => {
        state.pendingDeletes[meta.arg] = meta.requestId;
        state.changeError = null;
      })
      .addCase(deleteTask.fulfilled, (state, { payload }) => {
        tasksAdapter.removeOne(state.tasks, payload);
        delete state.pendingMoves[payload];
        delete state.pendingDeletes[payload];
      })
      .addCase(deleteTask.rejected, (state, { payload, meta }) => {
        if (state.pendingDeletes[meta.arg] !== meta.requestId) return;
        delete state.pendingDeletes[meta.arg];
        state.changeError = payload ?? null;
      })
      .addCase(sessionEnded, () => initialState);
  },
  selectors: {
    ...tasksAdapter.getSelectors((state: typeof initialState) => state.tasks),
    selectProjects: (state) => state.projects,
    selectLoad: (state) => state.load,
    selectCreate: (state) => state.create,
    selectChangeError: (state) => state.changeError,
  },
});

export const tasksSelectors = tasksSlice.selectors;
export const { changeErrorDismissed } = tasksSlice.actions;
