import styles from './ui.module.css';

/** Three modules of different size: the blocks the product is named after. */
export function Logo() {
  return (
    <span className={styles.logo}>
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <rect width="11" height="24" rx="3" fill="currentColor" />
        <rect x="13" width="11" height="14" rx="3" fill="var(--highlight)" />
        <rect x="13" y="16" width="11" height="8" rx="3" fill="currentColor" opacity="0.55" />
      </svg>
      Moduboard
    </span>
  );
}
