import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useDebouncedValue } from '@/shared/lib/hooks';
import { useAppDispatch } from '@/shared/lib/store';
import { buildColumns } from './board';
import { changeErrorDismissed, createTask, deleteTask, loadBoard, moveTask, tasksSelectors } from './tasksSlice';
import type { NewTask, Task, TaskStatus } from './types';

/**
 * View model of the board. Server data lives in the store because it outlives
 * the page; filters are local because nothing outside the page needs them.
 */
export function useTaskBoard() {
  const dispatch = useAppDispatch();
  const tasks = useSelector(tasksSelectors.selectAll);
  const projects = useSelector(tasksSelectors.selectProjects);
  const load = useSelector(tasksSelectors.selectLoad);
  const create = useSelector(tasksSelectors.selectCreate);
  const changeError = useSelector(tasksSelectors.selectChangeError);

  const [query, setQuery] = useState('');
  const [projectId, setProjectId] = useState<string | null>(null);
  const debouncedQuery = useDebouncedValue(query);

  useEffect(() => {
    void dispatch(loadBoard());
  }, [dispatch]);

  const columns = useMemo(
    () => buildColumns(tasks, { query: debouncedQuery, projectId }),
    [tasks, debouncedQuery, projectId],
  );

  const people = useMemo(() => [...new Set(tasks.map((task) => task.assignee))].sort(), [tasks]);

  return {
    load,
    create,
    changeError,
    projects,
    people,
    columns,
    query,
    projectId,
    setQuery,
    setProjectId,
    reload: () => void dispatch(loadBoard()),
    move: (task: Task, to: TaskStatus) => {
      if (task.status !== to) void dispatch(moveTask({ task, to }));
    },
    remove: (task: Task) => void dispatch(deleteTask(task.id)),
    add: async (draft: NewTask) => createTask.fulfilled.match(await dispatch(createTask(draft))),
    dismissError: () => dispatch(changeErrorDismissed()),
  };
}
