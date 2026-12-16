import { COLUMNS, type Task, type TaskStatus } from './types';

/* Pure board rules: no React, no store, no network. */

export interface BoardFilters {
  query: string;
  projectId: string | null;
}

export interface BoardColumn {
  status: TaskStatus;
  title: string;
  tasks: Task[];
}

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 } as const;

const byUrgency = (a: Task, b: Task) =>
  PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || a.dueDate.localeCompare(b.dueDate);

/** Newest first. A card that has just been dropped has no date yet, so it goes to the top. */
const byCompletion = (a: Task, b: Task) => (b.completedOn ?? '9999').localeCompare(a.completedOn ?? '9999');

export function buildColumns(tasks: Task[], { query, projectId }: BoardFilters): BoardColumn[] {
  const needle = query.trim().toLowerCase();
  const visible = tasks.filter(
    (task) =>
      (projectId === null || task.projectId === projectId) &&
      (needle === '' || `${task.key} ${task.title} ${task.assignee}`.toLowerCase().includes(needle)),
  );
  return COLUMNS.map((column) => ({
    ...column,
    tasks: visible
      .filter((task) => task.status === column.status)
      .sort(column.status === 'done' ? byCompletion : byUrgency),
  }));
}

export function isOverdue(task: Task, today: string): boolean {
  return task.status !== 'done' && task.dueDate < today;
}
