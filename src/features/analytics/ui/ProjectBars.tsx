import { ProjectLabel } from '@/shared/ui/ProjectLabel';
import type { AnalyticsSummary } from '../model/types';
import styles from './analytics.module.css';

export function ProjectBars({ projects }: { projects: AnalyticsSummary['byProject'] }) {
  return (
    <section className={styles.panel}>
      <h2>Project progress</h2>
      <ul className={styles.projects}>
        {projects.map((project) => {
          const total = project.done + project.open;
          return (
            <li key={project.projectId}>
              <span className={styles.barLabel}>
                <ProjectLabel name={project.name} color={project.color} />
                <span>
                  {project.done} of {total} done
                </span>
              </span>
              <div className={`${styles.track} ${styles.meter}`} aria-hidden="true">
                <span className={styles.doneFill} style={{ width: `${total ? (project.done / total) * 100 : 0}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
