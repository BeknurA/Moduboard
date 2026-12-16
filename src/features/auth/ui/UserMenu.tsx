import { useSelector } from 'react-redux';
import { Link } from 'react-router';
import { useAppDispatch } from '@/shared/lib/store';
import { Avatar } from '@/shared/ui/Avatar';
import { Button } from '@/shared/ui/Button';
import { authSelectors, signOut } from '../model/authSlice';
import styles from './auth.module.css';

export function UserMenu() {
  const dispatch = useAppDispatch();
  const user = useSelector(authSelectors.selectUser);
  if (!user) return null;
  return (
    <div className={styles.menu}>
      <Link to="/profile">
        <Avatar name={user.name} />
        {user.name}
      </Link>
      <Button variant="quiet" onClick={() => dispatch(signOut())}>
        Sign out
      </Button>
    </div>
  );
}
