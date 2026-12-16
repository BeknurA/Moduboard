import { useState } from 'react';
import { getMockMode, setMockMode, type MockMode } from '@/mocks/mode';
import styles from './layout.module.css';

/** Demonstration aid: makes loading and error states visible on demand. */
export function MockApiSwitch() {
  const [mode, setMode] = useState<MockMode>(getMockMode);
  return (
    <label className={styles.mock}>
      Mock API:
        <select
          value={mode}
          onChange={(event) => {
            const next = event.target.value as MockMode;
            setMockMode(next);
            setMode(next);
          }}
        >
          <option value="normal">Normal</option>
          <option value="slow">Slow (3 s)</option>
          <option value="failing">Failing (503)</option>
          <option value="expired">Session expired (401)</option>
        </select>
    </label>
  );
}
