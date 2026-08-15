import { Context } from '@temporalio/activity';
import { hostname } from 'node:os';

import { ACTIVITY_DURATION_MS } from './constants';

export async function processActivity(jobNumber: number) {
  const info = Context.current().info;
  const workerId = `worker-${hostname()}`;
  const workflowRunId = info.workflowExecution?.runId ?? 'unknown-run';
  const activityName = `activity-${jobNumber}`;
  const startTime = new Date().toISOString();

  console.log(
    `START ${activityName} | ${workerId} | run=${workflowRunId} | started=${startTime}`,
  );

  await new Promise<void>((resolve) => setTimeout(resolve, ACTIVITY_DURATION_MS));

  const completionTime = new Date().toISOString();
  console.log(
    `DONE  ${activityName} | ${workerId} | run=${workflowRunId} | completed=${completionTime}`,
  );

  return {
    activity: activityName,
    worker: workerId,
  };
}
