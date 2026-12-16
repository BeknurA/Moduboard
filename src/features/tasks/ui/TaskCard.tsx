import { ChevronsUp, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { formatDay, localDate } from '@/shared/lib/dates';
import { Avatar } from '@/shared/ui/Avatar';
import { Button } from '@/shared/ui/Button';
import { ProjectLabel } from '@/shared/ui/ProjectLabel';
import { isOverdue } from '../model/board';
import { COLUMNS, type Project, type Task, type TaskStatus } from '../model/types';
import styles from './tasks.module.css';

interface TaskCardProps {
  task: Task;
  project: Project | undefined;
  onMove: (to: TaskStatus) => void;
  onDelete: () => void;
}

function dateText(task: Task, overdue: boolean): string {
  if (task.status === 'done') return task.completedOn ? `Done ${formatDay(task.completedOn)}` : 'Done';
  return `${overdue ? 'Was due' : 'Due'} ${formatDay(task.dueDate)}`;
}

export function TaskCard({ task, project, onMove, onDelete }: TaskCardProps) {
  const overdue = isOverdue(task, localDate());
  const [isConfirming, setConfirming] = useState(false);
  return (
    <article
      className={styles.card}
      draggable
      onDragStart={(event) => event.dataTransfer.setData('text/plain', task.id)}
    >
      <p className={styles.origin}>
        <ProjectLabel name={project?.name ?? 'No project'} color={project?.color ?? 1} />
        <span>{task.key}</span>
      </p>
      <h3>{task.title}</h3>
      <p className={styles.meta}>
        {task.status !== 'done' && task.priority === 'high' && (
          <span className={styles.high}>
            <ChevronsUp size={15} aria-hidden="true" /> High priority
          </span>
        )}
        <span className={overdue ? styles.overdue : ''}>{dateText(task, overdue)}</span>
      </p>
      <p className={styles.person}>
        <Avatar name={task.assignee} /> {task.assignee}
      </p>
      <div className={styles.cardActions}>
        <select
          aria-label={`Status of ${task.title}`}
          value={task.status}
          onChange={(event) => onMove(event.target.value as TaskStatus)}
        >
          {COLUMNS.map((column) => (
            <option key={column.status} value={column.status}>
              {column.title}
            </option>
          ))}
        </select>
        <Button
          variant="quiet"
          className={isConfirming ? styles.confirm : ''}
          aria-label={`${isConfirming ? 'Confirm deleting' : 'Delete'} ${task.title}`}
          onClick={() => {
            setConfirming(!isConfirming);
            if (isConfirming) onDelete();
          }}
          onBlur={() => setConfirming(false)}
        >
          {isConfirming ? 'Delete?' : <Trash2 size={16} aria-hidden="true" />}
        </Button>
      </div>
    </article>
  );
}
