import { useState, type FormEvent } from 'react';
import type { RequestState } from '@/shared/lib/requestState';
import { Button } from '@/shared/ui/Button';
import { Field } from '@/shared/ui/Field';
import type { Credentials } from '../model/types';
import styles from './auth.module.css';

interface LoginFormProps {
  request: RequestState;
  notice: string | null;
  onSubmit: (credentials: Credentials) => void;
}

/** Presenter: knows how the form looks, not how signing in works. */
export function LoginForm({ request, notice, onSubmit }: LoginFormProps) {
  const [email, setEmail] = useState('demo@moduboard.dev');
  const [password, setPassword] = useState('demo1234');
  const isLoading = request.status === 'loading';

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit({ email, password });
  };

  return (
    <form className={styles.form} onSubmit={submit}>
      <h1>Sign in to Moduboard</h1>
      <p className={styles.hint}>The demo account is already filled in.</p>
      {notice && <p className={styles.notice}>{notice}</p>}
      <Field label="Email">
        <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </Field>
      <Field label="Password">
        <input
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </Field>
      {request.status === 'error' && (
        <p className={styles.error} role="alert">
          {request.error.message}
        </p>
      )}
      <Button type="submit" variant="primary" disabled={isLoading}>
        {isLoading ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  );
}
