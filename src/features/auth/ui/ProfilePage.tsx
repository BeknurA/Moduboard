import { useState, type FormEvent } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '@/shared/lib/store';
import { Avatar } from '@/shared/ui/Avatar';
import { Button } from '@/shared/ui/Button';
import { Field } from '@/shared/ui/Field';
import { Page } from '@/shared/ui/Page';
import { authSelectors, saveProfile } from '../model/authSlice';
import styles from './auth.module.css';

export default function ProfilePage() {
  const dispatch = useAppDispatch();
  const user = useSelector(authSelectors.selectUser);
  const request = useSelector(authSelectors.selectSaveProfile);
  const [name, setName] = useState(user?.name ?? '');
  const [position, setPosition] = useState(user?.position ?? '');
  const [submitted, setSubmitted] = useState(false);
  if (!user) return null;

  const isChanged = name.trim() !== user.name || position.trim() !== user.position;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    void dispatch(saveProfile({ name: name.trim(), position: position.trim() }));
  };

  return (
    <Page title="Profile">
      <section className={styles.profile}>
        <div className={styles.person}>
          <Avatar name={user.name} />
          <div>
            <h2>{user.name}</h2>
            <p>{user.position}</p>
          </div>
        </div>
        <form className={styles.form} onSubmit={submit}>
          <Field label="Email">
            <input value={user.email} disabled />
          </Field>
          <Field label="Name">
            <input required value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Position">
            <input value={position} onChange={(e) => setPosition(e.target.value)} />
          </Field>
          {submitted && request.status === 'error' && (
            <p className={styles.error} role="alert">
              {request.error.message}
            </p>
          )}
          {submitted && request.status === 'success' && !isChanged && <p role="status">Profile saved.</p>}
          <Button type="submit" variant="primary" disabled={!isChanged || request.status === 'loading'}>
            Save changes
          </Button>
        </form>
      </section>
    </Page>
  );
}
