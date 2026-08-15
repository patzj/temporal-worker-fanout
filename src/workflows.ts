import { proxyActivities, workflowInfo } from '@temporalio/workflow';

import { ACTIVITY_COUNT } from './constants';
import type * as activities from './activities';

const { processActivity } = proxyActivities<typeof activities>({
  startToCloseTimeout: '1 minute',
});

export async function fanOutWorkflow() {
  const jobs = Array.from({ length: ACTIVITY_COUNT }, (_, index) => index + 1);
  const activities = await Promise.all(jobs.map(processActivity));
  const { runId } = workflowInfo();

  return { runId, activities };
}
