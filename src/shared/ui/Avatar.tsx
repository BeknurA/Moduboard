import styles from './ui.module.css';

/** Initials in a circle. Decorative: the full name is always written next to it or in the title. */
export function Avatar({ name }: { name: string }) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');
  return (
    <span className={styles.avatar} title={name} aria-hidden="true">
      {initials}
    </span>
  );
}
