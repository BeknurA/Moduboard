import { Plus } from 'lucide-react';
import { useState } from 'react';
import { AsyncView } from '@/shared/ui/AsyncView';
import { Button } from '@/shared/ui/Button';
import { Page } from '@/shared/ui/Page';
import { useTaskBoard } from '../model/useTaskBoard';
import { Board } from './Board';
import { BoardToolbar } from './BoardToolbar';
import { NewTaskForm } from './NewTaskForm';
import styles from './tasks.module.css';

/** Container: connects the board view model to presenters and holds no rules of its own. */
export default function BoardPage() {
  const board = useTaskBoard();
  const [isAdding, setAdding] = useState(false);

  return (
    <Page
      title="Tasks"
      actions={
        <Button variant="primary" disabled={board.projects.length === 0} onClick={() => setAdding(!isAdding)}>
          {!isAdding && <Plus size={18} aria-hidden="true" />}
          {isAdding ? 'Close form' : 'New task'}
        </Button>
      }
    >
      <AsyncView
        request={board.load}
        hasData={board.projects.length > 0}
        loadingLabel="Loading the board…"
        onRetry={board.reload}
      >
        {isAdding && (
          <NewTaskForm
            projects={board.projects}
            people={board.people}
            request={board.create}
            onSubmit={async (draft) => {
              if (await board.add(draft)) setAdding(false);
            }}
          />
        )}
        {board.changeError && (
          <div className={styles.changeError} role="alert">
            <span>The change was not saved, so the task is back as it was. {board.changeError.message}</span>
            <Button variant="quiet" onClick={board.dismissError}>
              Dismiss
            </Button>
          </div>
        )}
        <BoardToolbar
          projects={board.projects}
          query={board.query}
          projectId={board.projectId}
          onQueryChange={board.setQuery}
          onProjectChange={board.setProjectId}
        />
        <Board columns={board.columns} projects={board.projects} onMove={board.move} onDelete={board.remove} />
      </AsyncView>
    </Page>
  );
}
