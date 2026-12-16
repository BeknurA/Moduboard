import { useState, type DragEvent } from 'react';
import { Button } from '@/shared/ui/Button';
import type { BoardColumn } from '../model/board';
import type { Project, Task, TaskStatus } from '../model/types';
import { TaskCard } from './TaskCard';
import styles from './tasks.module.css';

interface BoardProps {
  columns: BoardColumn[];
  projects: Project[];
  onMove: (task: Task, to: TaskStatus) => void;
  onDelete: (task: Task) => void;
}

/** A long column, usually "Done", starts folded. */
const FOLDED_LENGTH = 8;

/** Presenter: receives ready columns and reports intentions through callbacks. */
export function Board({ columns, projects, onMove, onDelete }: BoardProps) {
  const [dropTarget, setDropTarget] = useState<TaskStatus | null>(null);
  const [unfolded, setUnfolded] = useState<TaskStatus[]>([]);

  const drop = (event: DragEvent, to: TaskStatus) => {
    event.preventDefault();
    setDropTarget(null);
    const id = event.dataTransfer.getData('text/plain');
    const task = columns.flatMap((column) => column.tasks).find((item) => item.id === id);
    if (task) onMove(task, to);
  };

  return (
    <div className={styles.board}>
      {columns.map((column) => {
        const visible = unfolded.includes(column.status) ? column.tasks : column.tasks.slice(0, FOLDED_LENGTH);
        const hiddenCount = column.tasks.length - visible.length;
        return (
          <section
            key={column.status}
            aria-label={column.title}
            className={`${styles.column} ${dropTarget === column.status ? styles.dropTarget : ''}`}
            onDragOver={(event) => {
              event.preventDefault();
              setDropTarget(column.status);
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDropTarget(null);
            }}
            onDrop={(event) => drop(event, column.status)}
          >
            <h2>
              {column.title} <span>{column.tasks.length}</span>
            </h2>
            {column.tasks.length === 0 && <p className={styles.empty}>No tasks here.</p>}
            {visible.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                project={projects.find((project) => project.id === task.projectId)}
                onMove={(to) => onMove(task, to)}
                onDelete={() => onDelete(task)}
              />
            ))}
            {hiddenCount > 0 && (
              <Button variant="quiet" onClick={() => setUnfolded([...unfolded, column.status])}>
                Show {hiddenCount} more
              </Button>
            )}
          </section>
        );
      })}
    </div>
  );
}
