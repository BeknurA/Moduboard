import type { ReactNode } from 'react';
import { useDocumentTitle } from '@/shared/lib/hooks';
import styles from './ui.module.css';

interface PageProps {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function Page({ title, actions, children }: PageProps) {
  useDocumentTitle(title);
  return (
    <>
      <header className={styles.pageHeader}>
        <h1>{title}</h1>
        {actions}
      </header>
      {children}
    </>
  );
}
