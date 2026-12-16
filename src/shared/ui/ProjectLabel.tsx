import styles from './ui.module.css';

interface ProjectLabelProps {
  name: string;
  /** Number of a project colour from the theme, 1 to 5. */
  color: number;
}

export function ProjectLabel({ name, color }: ProjectLabelProps) {
  return (
    <span className={styles.project}>
      <i style={{ background: `var(--project-${color})` }} />
      {name}
    </span>
  );
}
