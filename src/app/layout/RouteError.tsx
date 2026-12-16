import { Button } from '@/shared/ui/Button';
import { Page } from '@/shared/ui/Page';

export function RouteError({ title }: { title: string }) {
  return (
    <Page title={title}>
      <div role="alert">
        <p>This page could not be opened. The rest of the application still works.</p>
        <Button onClick={() => window.location.reload()}>Reload</Button>
      </div>
    </Page>
  );
}
