import type { RequestState } from '@/shared/lib/requestState';
import { Field } from '@/shared/ui/Field';
import type { Settings } from '../model/types';
import styles from './settings.module.css';

interface SettingsFormProps {
  settings: Settings;
  request: RequestState;
  onChange: (settings: Settings) => void;
}

/** Presenter: every change is saved at once, so there is no draft state. */
export function SettingsForm({ settings, request, onChange }: SettingsFormProps) {
  return (
    <fieldset className={styles.form} disabled={request.status === 'loading'}>
      <h2>Appearance</h2>
      <Field label="Theme">
        <select
          value={settings.theme}
          onChange={(e) => onChange({ ...settings, theme: e.target.value as Settings['theme'] })}
        >
          <option value="system">Same as system</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </Field>
      <h2>Notifications</h2>
      <label>
        <input
          type="checkbox"
          checked={settings.notifyOnCreated}
          onChange={(e) => onChange({ ...settings, notifyOnCreated: e.target.checked })}
        />
        Notify me when a task is created
      </label>
      <label>
        <input
          type="checkbox"
          checked={settings.notifyOnCompleted}
          onChange={(e) => onChange({ ...settings, notifyOnCompleted: e.target.checked })}
        />
        Notify me when a task is completed
      </label>
      {request.status === 'error' && <p role="alert">The setting was not saved. {request.error.message}</p>}
    </fieldset>
  );
}
