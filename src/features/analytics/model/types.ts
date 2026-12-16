export interface AnalyticsSummary {
  total: number;
  completed: number;
  inProgress: number;
  overdue: number;
  /** Oldest week first; `weekStart` is a Monday, YYYY-MM-DD. The last week is the current one. */
  completedByWeek: Array<{ weekStart: string; count: number }>;
  byProject: Array<{ projectId: string; name: string; color: number; done: number; open: number }>;
  /** Open tasks of each person, busiest first. */
  workload: Array<{ name: string; open: number; overdue: number }>;
  /** Open tasks with the nearest due dates, overdue ones included. */
  deadlines: Array<{ id: string; title: string; project: string; color: number; dueDate: string }>;
  /** What the team did last, newest first. */
  activity: Array<{ id: string; person: string; action: string; title: string; at: string }>;
}
