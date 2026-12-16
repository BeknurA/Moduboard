import { useState, type FormEvent } from 'react';
import { localDate } from '@/shared/lib/dates';
import type { RequestState } from '@/shared/lib/requestState';
import { Button } from '@/shared/ui/Button';
import { Field } from '@/shared/ui/Field';
import type { NewTask, Project, TaskPriority } from '../model/types';
import styles from './tasks.module.css';

interface NewTaskFormProps {
  projects: Project[];
  /** Names offered for the assignee; another name can still be typed. */
  people: string[];
  request: RequestState;
  onSubmit: (draft: NewTask) => void;
}

export function NewTaskForm({ projects, people, request, onSubmit }: NewTaskFormProps) {
  const [draft, setDraft] = useState<NewTask>(() => ({
    title: '',
    projectId: projects[0]?.id ?? '',
    priority: 'medium',
    assignee: '',
    dueDate: localDate(7),
  }));
  const [submitted, setSubmitted] = useState(false);
  const set = (changes: Partial<NewTask>) => setDraft({ ...draft, ...changes });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    onSubmit({ ...draft, title: draft.title.trim(), assignee: draft.assignee.trim() || 'Unassigned' });
  };

  return (
    <form className={styles.form} onSubmit={submit}>
      <Field label="Title">
        <input required pattern=".*\S.*" value={draft.title} onChange={(e) => set({ title: e.target.value })} />
      </Field>
      <Field label="Project">
        <select value={draft.projectId} onChange={(e) => set({ projectId: e.target.value })}>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Priority">
        <select value={draft.priority} onChange={(e) => set({ priority: e.target.value as TaskPriority })}>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </Field>
      <Field label="Assignee">
        <input list="people" value={draft.assignee} onChange={(e) => set({ assignee: e.target.value })} />
      </Field>
      <datalist id="people">
        {people.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>
      <Field label="Due date">
        <input type="date" required value={draft.dueDate} onChange={(e) => set({ dueDate: e.target.value })} />
      </Field>
      <Button type="submit" variant="primary" disabled={request.status === 'loading'}>
        {request.status === 'loading' ? 'Adding…' : 'Add task'}
      </Button>
      {submitted && request.status === 'error' && <p role="alert">{request.error.message}</p>}
    </form>
  );
}
