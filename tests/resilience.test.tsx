import { act, render, screen, waitFor } from '@testing-library/react';
import { delay, http } from 'msw';
import { createMemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '@/app/App';
import { features } from '@/app/registry';
import { createRoutes } from '@/app/router';
import { restoreSession } from '@/features/auth';
import { signOut } from '@/features/auth/model/authSlice';
import { analyticsSelectors } from '@/features/analytics/model/analyticsSlice';
import { notificationsSelectors } from '@/features/notifications/model/notificationsSlice';
import { deleteTask, loadBoard, moveTask, tasksSelectors } from '@/features/tasks/model/tasksSlice';
import { setMockMode } from '@/mocks/mode';
import type { FeatureModule } from '@/shared/contracts/featureModule';
import { createTestStore, read } from './helpers';
import { server } from './setup';

async function boardWithOpenTask() {
  const { store } = createTestStore();
  await store.dispatch(loadBoard());
  const task = read(store, tasksSelectors.selectAll).find((item) => item.status === 'todo')!;
  return { store, task };
}

describe('a session that ends while a request is running', () => {
  it('leaves nothing behind for the next user', async () => {
    const { store, task } = await boardWithOpenTask();
    server.use(
      http.patch('*/api/tasks/:id', async () => {
        await delay(50); // then the regular handler answers
      }),
    );
    const move = store.dispatch(moveTask({ task, to: 'done' }));
    store.dispatch(signOut());
    await move;
    await delay(400); // longer than the wait of the analytics listener

    expect(read(store, notificationsSelectors.selectItems)).toEqual([]);
    expect(read(store, analyticsSelectors.selectLoad).status).toBe('idle');
  });

  it('cancels a refresh of the analytics that was about to start', async () => {
    const { store, task } = await boardWithOpenTask();
    await store.dispatch(moveTask({ task, to: 'done' }));
    store.dispatch(signOut());
    await delay(400);
    expect(read(store, analyticsSelectors.selectLoad).status).toBe('idle');
  });

  it('does not keep the error of a refused deletion', async () => {
    const { store, task } = await boardWithOpenTask();
    setMockMode('expired');
    await store.dispatch(deleteTask(task.id));
    expect(read(store, tasksSelectors.selectChangeError)).toBeNull();
  });
});

describe('reloading the board during a move', () => {
  it('keeps the card where the user put it', async () => {
    const { store, task } = await boardWithOpenTask();
    server.use(
      http.patch('*/api/tasks/:id', async () => {
        await delay(50);
      }),
    );
    const move = store.dispatch(moveTask({ task, to: 'review' }));
    await store.dispatch(loadBoard());
    const status = () => read(store, (state) => tasksSelectors.selectById(state, task.id))?.status;
    expect(status()).toBe('review');
    await move;
    expect(status()).toBe('review');
  });
});

describe('a broken widget', () => {
  afterEach(() => vi.restoreAllMocks());

  it('disappears without taking the application down', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const broken: FeatureModule = {
      id: 'broken',
      reducer: (state = null) => state,
      slots: {
        header: () => {
          throw new Error('Widget failed');
        },
      },
    };
    const installed = [broken, ...features];
    const { store } = createTestStore({ features: installed });
    const router = createMemoryRouter(createRoutes(installed), { initialEntries: ['/tasks'] });
    render(<App store={store} router={router} />);
    await act(async () => void (await store.dispatch(restoreSession())));
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Tasks' })).toBeInTheDocument());
    expect(screen.getByRole('button', { name: /Notifications/ })).toBeInTheDocument();
  });
});
