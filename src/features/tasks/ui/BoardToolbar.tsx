import { ProjectLabel } from '@/shared/ui/ProjectLabel';
import type { Project } from '../model/types';
import styles from './tasks.module.css';

interface BoardToolbarProps {
  projects: Project[];
  query: string;
  projectId: string | null;
  onQueryChange: (query: string) => void;
  onProjectChange: (projectId: string | null) => void;
}

export function BoardToolbar({ projects, query, projectId, onQueryChange, onProjectChange }: BoardToolbarProps) {
  return (
    <div className={styles.toolbar}>
      <input
        type="search"
        aria-label="Search by title, number or assignee"
        placeholder="Title, number or assignee"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
      />
      <div className={styles.filter} role="group" aria-label="Project">
        <button type="button" aria-pressed={projectId === null} onClick={() => onProjectChange(null)}>
          All projects
        </button>
        {projects.map((project) => (
          <button
            key={project.id}
            type="button"
            aria-pressed={projectId === project.id}
            onClick={() => onProjectChange(project.id)}
          >
            <ProjectLabel name={project.name} color={project.color} />
          </button>
        ))}
      </div>
    </div>
  );
}
