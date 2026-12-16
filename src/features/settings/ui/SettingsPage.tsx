import { useSelector } from 'react-redux';
import { useAppDispatch } from '@/shared/lib/store';
import { AsyncView } from '@/shared/ui/AsyncView';
import { Page } from '@/shared/ui/Page';
import { loadSettings, saveSettings, settingsSelectors } from '../model/settingsSlice';
import { SettingsForm } from './SettingsForm';

/** Container. The settings themselves are loaded by a listener when a session starts. */
export default function SettingsPage() {
  const dispatch = useAppDispatch();
  const settings = useSelector(settingsSelectors.selectSettings);
  const load = useSelector(settingsSelectors.selectLoad);
  const save = useSelector(settingsSelectors.selectSave);

  return (
    <Page title="Settings">
      <AsyncView
        request={load}
        hasData={settings !== null}
        loadingLabel="Loading settings…"
        onRetry={() => void dispatch(loadSettings())}
      >
        {settings && (
          <SettingsForm settings={settings} request={save} onChange={(next) => void dispatch(saveSettings(next))} />
        )}
      </AsyncView>
    </Page>
  );
}
