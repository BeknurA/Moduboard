/* In-memory data of the mock backend. It has its own types: a real server would not share ours. */
import { ACTIVITY, COMPLETED, NOTIFICATIONS, OPEN, PROJECTS, type Priority, type Status } from './seed';

interface TaskRow {
  id: string;
  key: string;
  title: string;
  projectId: string;
  status: Status;
  priority: Priority;
  assignee: string;
  dueDate: string;
  completedOn: string | null;
}

type NewTaskRow = Pick<TaskRow, 'title' | 'projectId' | 'priority' | 'assignee' | 'dueDate'>;

const WEEKS = 12;
const ACTION: Record<Status, string> = {
  todo: 'returned to the list',
  in_progress: 'started',
  review: 'sent to review',
  done: 'completed',
};

/** Local calendar date as YYYY-MM-DD, shifted by `offset` days from today. */
export function day(offset = 0): string {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();
const daysSinceMonday = () => (new Date().getDay() + 6) % 7;

export function createDb() {
  let nextId = 1;
  const lastNumber = new Map<string, number>();

  const row = (input: NewTaskRow, status: Status, completedOn: string | null): TaskRow => {
    const prefix = PROJECTS.find((project) => project.id === input.projectId)?.prefix ?? 'TASK';
    const number = (lastNumber.get(prefix) ?? 0) + 1;
    lastNumber.set(prefix, number);
    return { ...input, id: `t${nextId++}`, key: `${prefix}-${number}`, status, completedOn };
  };

  const tasks = [
    ...COMPLETED.map(([projectId, title, priority, assignee, completed]) =>
      row({ projectId, title, priority, assignee, dueDate: day(completed + 1) }, 'done', day(completed)),
    ),
    ...OPEN.map(([projectId, title, status, priority, assignee, due]) =>
      row({ projectId, title, priority, assignee, dueDate: day(due) }, status, null),
    ),
  ];

  return {
    user: { id: 'u1', name: 'Dana Iskakova', email: 'demo@moduboard.dev', position: 'Project manager' },
    password: 'demo1234',
    settings: { theme: 'system', notifyOnCreated: true, notifyOnCompleted: true },
    projects: PROJECTS.map(({ id, name, color }) => ({ id, name, color })),
    notifications: NOTIFICATIONS.map(([text, hours, read], i) => ({
      id: `n${i + 1}`,
      text,
      createdAt: hoursAgo(hours),
      read,
    })),
    activity: ACTIVITY.map(([person, action, title, hours], i) => ({
      id: `a${i + 1}`,
      person,
      action,
      title,
      at: hoursAgo(hours),
    })),
    tasks,

    log(action: string, title: string) {
      this.activity.unshift({
        id: `a${this.activity.length + 1}`,
        person: this.user.name,
        action,
        title,
        at: hoursAgo(0),
      });
    },

    createTask({ title, projectId, priority, assignee, dueDate }: NewTaskRow): TaskRow {
      const task = row({ title, projectId, priority, assignee, dueDate }, 'todo', null);
      this.tasks.push(task);
      this.log('added', task.title);
      return task;
    },

    changeStatus(task: TaskRow, status: Status): TaskRow {
      if (status !== task.status) this.log(ACTION[status], task.title);
      if (status !== 'done') task.completedOn = null;
      else if (task.status !== 'done') task.completedOn = day();
      task.status = status;
      return task;
    },

    summary() {
      const today = day();
      const thisMonday = -daysSinceMonday();
      const open = this.tasks.filter((task) => task.status !== 'done');
      const isOverdue = (task: TaskRow) => task.dueDate < today;
      const people = [...new Set(open.map((task) => task.assignee))];

      return {
        total: this.tasks.length,
        completed: this.tasks.length - open.length,
        inProgress: open.filter((task) => task.status !== 'todo').length,
        overdue: open.filter(isOverdue).length,
        completedByWeek: Array.from({ length: WEEKS }, (_, i) => {
          const from = thisMonday + (i - WEEKS + 1) * 7;
          const [first, last] = [day(from), day(from + 6)];
          const count = this.tasks.filter(
            ({ completedOn }) => completedOn !== null && completedOn >= first && completedOn <= last,
          ).length;
          return { weekStart: first, count };
        }),
        byProject: this.projects.map((project) => {
          const own = this.tasks.filter((task) => task.projectId === project.id);
          const done = own.filter((task) => task.status === 'done').length;
          return { projectId: project.id, name: project.name, color: project.color, done, open: own.length - done };
        }),
        workload: people
          .map((name) => {
            const own = open.filter((task) => task.assignee === name);
            return { name, open: own.length, overdue: own.filter(isOverdue).length };
          })
          .sort((a, b) => b.open - a.open || a.name.localeCompare(b.name)),
        deadlines: open
          .toSorted((a, b) => a.dueDate.localeCompare(b.dueDate))
          .slice(0, 5)
          .map(({ id, title, projectId, dueDate }) => {
            const project = this.projects.find((item) => item.id === projectId);
            return { id, title, dueDate, project: project?.name ?? 'No project', color: project?.color ?? 1 };
          }),
        activity: this.activity.slice(0, 4),
      };
    },
  };
}

export type Db = ReturnType<typeof createDb>;
