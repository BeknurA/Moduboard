import { describe, expect, it } from 'vitest';
import { createAppStore } from '@/app/store';
import { tasksFeature } from '@/features/tasks';
import { buildColumns, isOverdue } from '@/features/tasks/model/board';
import { createTask, deleteTask, loadBoard, moveTask, tasksSelectors } from '@/features/tasks/model/tasksSlice';
import type { Task } from '@/features/tasks/model/types';
import { setMockMode } from '@/mocks/mode';
import { ApiError } from '@/shared/api/apiError';
import type { HttpClient } from '@/shared/api/httpClient';
import { createMemoryTokenStorage } from '@/shared/api/tokenStorage';
import { sessionEnded } from '@/shared/contracts/events';
import { createTestStore, read } from './helpers';

const task: Task = {
  id: 'x',
  key: 'BUS-1',
  title: 'Write the report',
  projectId: 'p1',
  status: 'todo',
  priority: 'medium',
  assignee: 'Dias',
  dueDate: '2030-01-10',
  completedOn: null,
};

/** A store whose HTTP client is a fake: every PATCH waits until the test settles it. */
async function storeWithManualPatches() {
  const patches: Array<{ succeed: (saved: Task) => void; fail: () => void }> = [];
  const fake = {
    get: async (path: string) => (path === '/projects' ? [{ id: 'p1', name: 'Mobile app', color: 1 }] : [task]),
    patch: () =>
      new Promise((resolve, reject) => {
        patches.push({
          succeed: resolve,
          fail: () => reject(new ApiError({ kind: 'server', status: 503, message: 'Down' })),
        });
      }),
  } as unknown as HttpClient;
  const store = createAppStore([tasksFeature], { http: fake, tokenStorage: createMemoryTokenStorage() });
  await store.dispatch(loadBoard());
  const status = () => read(store, (state) => tasksSelectors.selectById(state, 'x'))?.status;
  return { store, patches, status };
}

describe('loading the board', () => {
  it('goes idle -> loading -> success', async () => {
    const { store } = createTestStore();
    expect(read(store, tasksSelectors.selectLoad).status).toBe('idle');
    const request = store.dispatch(loadBoard());
    expect(read(store, tasksSelectors.selectLoad).status).toBe('loading');
    await request;
    expect(read(store, tasksSelectors.selectLoad).status).toBe('success');
    expect(read(store, tasksSelectors.selectAll).length).toBeGreaterThan(0);
  });

  it('ends in an error state with a message, and recovers on retry', async () => {
    const { store } = createTestStore();
    setMockMode('failing');
    await store.dispatch(loadBoard());
    expect(read(store, tasksSelectors.selectLoad)).toMatchObject({ status: 'error', error: { status: 503 } });
    setMockMode('normal');
    await store.dispatch(loadBoard());
    expect(read(store, tasksSelectors.selectLoad).status).toBe('success');
  });

  it('ignores an answer that arrives after sign-out', async () => {
    const { store } = createTestStore();
    const request = store.dispatch(loadBoard());
    store.dispatch(sessionEnded({ reason: 'signed_out' }));
    await request;
    expect(read(store, tasksSelectors.selectAll)).toEqual([]);
  });
});

describe('moving a task', () => {
  it('shows the move at once and puts the task back when the server refuses', async () => {
    const { store, patches, status } = await storeWithManualPatches();
    const request = store.dispatch(moveTask({ task, to: 'done' }));
    expect(status()).toBe('done');
    patches[0]!.fail();
    await request;
    expect(status()).toBe('todo');
    expect(read(store, tasksSelectors.selectChangeError)).toMatchObject({ status: 503 });
  });

  it('lets only the newest of two quick moves decide the result', async () => {
    const { store, patches, status } = await storeWithManualPatches();
    const first = store.dispatch(moveTask({ task, to: 'in_progress' }));
    const second = store.dispatch(moveTask({ task: { ...task, status: 'in_progress' }, to: 'review' }));
    patches[0]!.succeed({ ...task, status: 'in_progress' });
    await first;
    expect(status()).toBe('review');
    patches[1]!.fail();
    await second;
    // Back to the last status that the server confirmed, not to the original one.
    expect(status()).toBe('in_progress');
  });
});

describe('creating and deleting', () => {
  it('adds the task returned by the server and removes a deleted one', async () => {
    const { store } = createTestStore();
    await store.dispatch(loadBoard());
    const before = read(store, tasksSelectors.selectTotal);
    const { title, projectId, priority, assignee, dueDate } = task;
    const created = await store.dispatch(createTask({ title, projectId, priority, assignee, dueDate })).unwrap();
    expect(read(store, tasksSelectors.selectTotal)).toBe(before + 1);
    await store.dispatch(deleteTask(created.id));
    expect(read(store, tasksSelectors.selectTotal)).toBe(before);
  });
});

describe('board rules', () => {
  it('filters by text and project, and sorts by priority, then by due date', () => {
    const tasks: Task[] = [
      { ...task, id: 'a', priority: 'low' },
      { ...task, id: 'b', priority: 'high', dueDate: '2030-02-01' },
      { ...task, id: 'c', priority: 'high', dueDate: '2030-01-01' },
      { ...task, id: 'd', projectId: 'p2' },
      { ...task, id: 'e', title: 'Other', assignee: 'Aliya' },
    ];
    const [todo] = buildColumns(tasks, { query: ' DIAS ', projectId: 'p1' });
    expect(todo!.tasks.map((item) => item.id)).toEqual(['c', 'b', 'a']);
  });

  it('puts finished tasks in order of completion, with a card that was just dropped on top', () => {
    const done: Task = { ...task, status: 'done' };
    const tasks: Task[] = [
      { ...done, id: 'old', completedOn: '2030-01-01', priority: 'high' },
      { ...done, id: 'new', completedOn: '2030-01-05' },
      { ...done, id: 'dropped', completedOn: null },
    ];
    const columns = buildColumns(tasks, { query: '', projectId: null });
    expect(columns[3]!.tasks.map((item) => item.id)).toEqual(['dropped', 'new', 'old']);
  });

  it('never calls a finished task overdue', () => {
    expect(isOverdue(task, '2030-01-10')).toBe(false);
    expect(isOverdue(task, '2030-01-11')).toBe(true);
    expect(isOverdue({ ...task, status: 'done' }, '2030-01-11')).toBe(false);
  });
});
