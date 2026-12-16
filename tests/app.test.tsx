import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { App } from '@/app/App';
import { features } from '@/app/registry';
import { createRoutes } from '@/app/router';
import { restoreSession } from '@/features/auth';
import { setMockMode } from '@/mocks/mode';
import { createTestStore } from './helpers';

function open(path: string, token: string | null = 'mock-session-token') {
  const { store, tokenStorage } = createTestStore({ token });
  void store.dispatch(restoreSession());
  const router = createMemoryRouter(createRoutes(features), { initialEntries: [path] });
  render(<App store={store} router={router} />);
  return { user: userEvent.setup(), tokenStorage };
}

describe('signing in', () => {
  it('rejects a wrong password and then opens the requested page', async () => {
    const { user } = open('/tasks', null);
    const password = await screen.findByLabelText('Password');
    await user.clear(password);
    await user.type(password, 'wrong');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Wrong email or password.');

    await user.clear(password);
    await user.type(password, 'demo1234');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('heading', { name: 'Tasks' })).toBeInTheDocument();
  });

  it('returns to the sign-in form when the session expires', async () => {
    const { user, tokenStorage } = open('/tasks');
    await screen.findByText('Add push notifications');
    setMockMode('expired');
    await user.selectOptions(screen.getByLabelText('Status of Add push notifications'), 'done');
    expect(await screen.findByText('Your session has expired. Sign in again.')).toBeInTheDocument();
    expect(tokenStorage.get()).toBeNull();
  });
});

describe('task board', () => {
  it('shows an error with a retry button, then the data', async () => {
    const { user } = open('/settings');
    await screen.findByLabelText('Theme');
    setMockMode('failing');
    await user.click(screen.getByRole('link', { name: 'Tasks' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('temporarily unavailable');
    setMockMode('normal');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Add push notifications')).toBeInTheDocument();
  });

  it('moves a card to "Done" and announces it in the notifications', async () => {
    const { user } = open('/tasks');
    await screen.findByText('Add push notifications');
    await user.selectOptions(screen.getByLabelText('Status of Add push notifications'), 'done');
    const done = screen.getByRole('region', { name: 'Done' });
    expect(within(done).getByText('Add push notifications')).toBeInTheDocument();
    expect(await screen.findByText('Completed: Add push notifications')).toBeInTheDocument();
  });

  it('creates a task through the form', async () => {
    const { user } = open('/tasks');
    await screen.findByText('Add push notifications');
    await user.click(screen.getByRole('button', { name: 'New task' }));
    await user.type(screen.getByLabelText('Title'), 'Prepare the demo');
    await user.click(screen.getByRole('button', { name: 'Add task' }));
    expect(await screen.findByRole('heading', { name: 'Prepare the demo' })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Add task' })).not.toBeInTheDocument());
  });

  it('deletes a task only after the second click', async () => {
    const { user } = open('/tasks');
    await screen.findByText('Add push notifications');
    await user.click(screen.getByRole('button', { name: 'Delete Add push notifications' }));
    expect(screen.getByText('Add push notifications')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Confirm deleting Add push notifications' }));
    await waitFor(() => expect(screen.queryByText('Add push notifications')).not.toBeInTheDocument());
  });
});
