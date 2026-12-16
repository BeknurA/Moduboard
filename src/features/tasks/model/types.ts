import type { TaskStatus } from '@/shared/contracts/events';

export type { TaskStatus };
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Project {
  id: string;
  name: string;
  /** Number of a project colour from the theme, 1 to 5. */
  color: number;
}

export interface Task {
  id: string;
  /** Short name people use in conversation, for example BUS-12. */
  key: string;
  title: string;
  projectId: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: string;
  /** Calendar date, YYYY-MM-DD. */
  dueDate: string;
  completedOn: string | null;
}

export type NewTask = Omit<Task, 'id' | 'key' | 'status' | 'completedOn'>;

export const COLUMNS: ReadonlyArray<{ status: TaskStatus; title: string }> = [
  { status: 'todo', title: 'To do' },
  { status: 'in_progress', title: 'In progress' },
  { status: 'review', title: 'Review' },
  { status: 'done', title: 'Done' },
];
