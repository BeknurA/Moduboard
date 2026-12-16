import type { ReactNode } from 'react';
import type { RequestState } from '@/shared/lib/requestState';
import { Button } from './Button';
import styles from './ui.module.css';

interface AsyncViewProps {
  request: RequestState;
  /** True when earlier data can stay on screen during a refresh or after a failed one. */
  hasData: boolean;
  loadingLabel: string;
  onRetry: () => void;
  children: ReactNode;
}

/** Single place that decides what loading, error and success look like. */
export function AsyncView({ request, hasData, loadingLabel, onRetry, children }: AsyncViewProps) {
  if (!hasData && request.status === 'error') {
    return (
      <div className={styles.state} role="alert">
        <p className={styles.stateTitle}>{request.error.message}</p>
        <Button onClick={onRetry}>Try again</Button>
      </div>
    );
  }
  if (!hasData) {
    return (
      <div className={styles.state} role="status">
        <span className={styles.spinner} aria-hidden="true" />
        <p>{loadingLabel}</p>
      </div>
    );
  }
  return (
    <div aria-busy={request.status === 'loading'}>
      {request.status === 'error' && (
        <div className={styles.banner} role="alert">
          <span>{request.error.message} The data below may be out of date.</span>
          <Button variant="quiet" onClick={onRetry}>
            Try again
          </Button>
        </div>
      )}
      {children}
    </div>
  );
}
