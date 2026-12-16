import { Provider } from 'react-redux';
import { RouterProvider } from 'react-router';
import { AuthGate } from '@/features/auth';
import type { createAppRouter } from './router';
import type { AppStore } from './store';

interface AppProps {
  store: AppStore;
  router: ReturnType<typeof createAppRouter>;
}

export function App({ store, router }: AppProps) {
  return (
    <Provider store={store}>
      <AuthGate>
        <RouterProvider router={router} />
      </AuthGate>
    </Provider>
  );
}
