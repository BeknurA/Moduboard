import type { HttpClient } from '@/shared/api/httpClient';
import type { NewTask, Project, Task, TaskStatus } from '../model/types';

export const tasksApi = (http: HttpClient) => ({
  listProjects: () => http.get<Project[]>('/projects'),
  listTasks: () => http.get<Task[]>('/tasks'),
  createTask: (task: NewTask) => http.post<Task>('/tasks', task),
  changeStatus: (id: string, status: TaskStatus) => http.patch<Task>(`/tasks/${id}`, { status }),
  deleteTask: (id: string) => http.delete(`/tasks/${id}`),
});
