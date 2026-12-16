import { waitFor } from '@testing-library/react';
import { http } from 'msw';
import { describe, expect, it } from 'vitest';
import { analyticsSelectors, loadSummary } from '@/features/analytics/model/analyticsSlice';
import { notificationsSelectors } from '@/features/notifications/model/notificationsSlice';
import { saveSettings } from '@/features/settings/model/settingsSlice';
import { loadBoard, moveTask, tasksSelectors } from '@/features/tasks/model/tasksSlice';
import { setMockMode } from '@/mocks/mode';
import { createTestStore, read } from './helpers';
import { server } from './setup';

async function boardWithOpenTask() {
  const { store } = createTestStore();
  await store.dispatch(loadBoard());
  const open = read(store, tasksSelectors.selectAll).filter((task) => task.status !== 'done');
  const texts = () => read(store, notificationsSelectors.selectItems).map((item) => item.text);
  return { store, open, texts };
}

describe('communication between independent features', () => {
  it('a completed task raises a notification and refreshes the analytics', async () => {
    const { store, open, texts } = await boardWithOpenTask();
    await store.dispatch(loadSummary());
    const before = read(store, analyticsSelectors.selectSummary)!.completed;

    await store.dispatch(moveTask({ task: open[0]!, to: 'done' }));

    expect(texts()).toContain(`Completed: ${open[0]!.title}`);
    await waitFor(() => expect(read(store, analyticsSelectors.selectSummary)!.completed).toBe(before + 1));
  });

  it('a change the server refused is not announced', async () => {
    const { store, open, texts } = await boardWithOpenTask();
    setMockMode('failing');
    await store.dispatch(moveTask({ task: open[0]!, to: 'done' }));
    expect(texts()).toEqual([]);
  });

  it('several changes in a row cause one refresh of the analytics', async () => {
    const { store, open } = await boardWithOpenTask();
    let requests = 0;
    server.use(
      http.get('*/api/analytics/summary', () => {
        requests += 1; // returns nothing, so the regular handler answers
      }),
    );
    for (const task of open.slice(0, 3)) await store.dispatch(moveTask({ task, to: 'done' }));
    await waitFor(() => expect(read(store, analyticsSelectors.selectLoad).status).toBe('success'));
    expect(requests).toBe(1);
  });

  it('switching a preference off in settings silences notifications', async () => {
    const { store, open, texts } = await boardWithOpenTask();
    await store.dispatch(saveSettings({ theme: 'dark', notifyOnCreated: true, notifyOnCompleted: false }));
    await store.dispatch(moveTask({ task: open[0]!, to: 'done' }));
    expect(texts()).toEqual([]);
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
