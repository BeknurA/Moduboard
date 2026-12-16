import { AsyncView } from '@/shared/ui/AsyncView';
import { Page } from '@/shared/ui/Page';
import { useSummary } from '../model/useSummary';
import { ActivityList } from './ActivityList';
import styles from './analytics.module.css';
import { DeadlineList } from './DeadlineList';
import { ProjectBars } from './ProjectBars';
import { StatStrip } from './StatStrip';
import { WeeklyColumns } from './WeeklyColumns';
import { WorkloadBars } from './WorkloadBars';

/** Container: fetches the summary and hands plain data to presenters. */
export default function DashboardPage() {
  const { summary, load, reload } = useSummary();
  return (
    <Page title="Dashboard">
      <AsyncView request={load} hasData={summary !== null} loadingLabel="Loading the figures…" onRetry={reload}>
        {summary && (
          <div className={styles.dashboard}>
            <StatStrip summary={summary} />
            <WeeklyColumns weeks={summary.completedByWeek} />
            <DeadlineList deadlines={summary.deadlines} />
            <ProjectBars projects={summary.byProject} />
            <WorkloadBars people={summary.workload} />
            <ActivityList activity={summary.activity} />
          </div>
        )}
      </AsyncView>
    </Page>
  );
}
