import { createAction, nanoid } from '@reduxjs/toolkit';

/*
 * Domain events: the only channel through which features influence one another.
 * A publisher does not know who listens, and a listener does not know who published.
 * Events describe facts the server has already confirmed, never intentions.
 */

export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';
export type ThemePreference = 'system' | 'light' | 'dark';

function defineEvent<P>(type: string) {
  return createAction(type, (payload: P) => ({
    payload,
    meta: { eventId: nanoid(), occurredAt: new Date().toISOString() },
  }));
}

export const sessionStarted = defineEvent<{ userId: string; name: string }>('event/sessionStarted');
export const sessionEnded = defineEvent<{ reason: 'signed_out' | 'expired' }>('event/sessionEnded');

export const taskCreated = defineEvent<{ taskId: string; title: string }>('event/taskCreated');
export const taskDeleted = defineEvent<{ taskId: string }>('event/taskDeleted');
export const taskStatusChanged = defineEvent<{
  taskId: string;
  title: string;
  from: TaskStatus;
  to: TaskStatus;
}>('event/taskStatusChanged');

export const preferencesChanged = defineEvent<{
  theme: ThemePreference;
  notifyOnCreated: boolean;
  notifyOnCompleted: boolean;
}>('event/preferencesChanged');
