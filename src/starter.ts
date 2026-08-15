import { randomUUID } from 'node:crypto';

import { Connection, WorkflowClient } from '@temporalio/client';

import { ACTIVITY_COUNT, TASK_QUEUE } from './constants';
import { fanOutWorkflow } from './workflows';

async function main(): Promise<void> {
  const connection = await Connection.connect({
    address: process.env.TEMPORAL_ADDRESS ?? 'temporal:7233',
  });
  const client = new WorkflowClient({ connection });
  const workflowId = `fanout-${randomUUID()}`;

  console.log(`START WORKFLOW | activities=${ACTIVITY_COUNT}`);

  const result = await client.execute(fanOutWorkflow, {
    taskQueue: TASK_QUEUE,
    workflowId,
    args: [],
  });

  console.log('\n=== WORKFLOW RUN ===');
  console.log(`Run ID: ${result.runId}`);
  console.log('\n=== ACTIVITY ASSIGNMENTS ===');
  console.table(result.activities);
  console.log(`DONE WORKFLOW | run=${result.runId}`);

  await connection.close();
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
