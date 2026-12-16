import { Logo } from '@/shared/ui/Logo';
import styles from './auth.module.css';

/** Heights of the cards in each column of the drawn board; the number after the colon is a project colour. */
const COLUMNS = [
  ['96:1', '64:3', '120:2', '72:1'],
  ['132:4', '72:2', '88:5'],
  ['72:3', '112:1'],
  ['64:2', '84:5', '64:1', '104:4', '72:3'],
];

export function LoginArtwork() {
  return (
    <div className={styles.artwork}>
      <Logo />
      <p>Plan the work. See where it stands.</p>
      <div className={styles.columns} aria-hidden="true">
        {COLUMNS.map((cards, column) => (
          <div key={column}>
            {cards.map((card, i) => {
              const [height, color] = card.split(':');
              return <i key={i} style={{ height: `${height}px`, background: `var(--project-${color})` }} />;
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
