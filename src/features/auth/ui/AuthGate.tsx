import type { ReactNode } from 'react';
import { useSelector } from 'react-redux';
import { useDocumentTitle } from '@/shared/lib/hooks';
import { useAppDispatch } from '@/shared/lib/store';
import { authSelectors, signIn } from '../model/authSlice';
import styles from './auth.module.css';
import { LoginArtwork } from './LoginArtwork';
import { LoginForm } from './LoginForm';

/** Container: shows the application to a signed-in user and the sign-in form to everyone else. */
export function AuthGate({ children }: { children: ReactNode }) {
  const session = useSelector(authSelectors.selectSession);
  if (session === 'signed_in') return children;
  if (session === 'restoring') return <p className={styles.restoring}>Restoring your session…</p>;
  return <SignIn />;
}

function SignIn() {
  useDocumentTitle('Sign in');
  const dispatch = useAppDispatch();
  const request = useSelector(authSelectors.selectSignIn);
  const endedBecause = useSelector(authSelectors.selectEndedBecause);

  return (
    <main className={styles.screen}>
      <LoginArtwork />
      <LoginForm
        request={request}
        notice={endedBecause === 'expired' ? 'Your session has expired. Sign in again.' : null}
        onSubmit={(credentials) => void dispatch(signIn(credentials))}
      />
    </main>
  );
}
