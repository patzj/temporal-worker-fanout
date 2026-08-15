import { rmSync, writeFileSync } from 'node:fs';
import { hostname } from 'node:os';

import { NativeConnection, Worker } from '@temporalio/worker';

import { processActivity } from './activities';
import { ACTIVITY_CONCURRENCY_LIMIT, TASK_QUEUE } from './constants';

const readyFile = '/tmp/worker-ready';

async function main(): Promise<void> {
  rmSync(readyFile, { force: true });

  const workerId = `worker-${hostname()}`;
  const connection = await NativeConnection.connect({
    address: process.env.TEMPORAL_ADDRESS ?? 'temporal:7233',
  });
  const worker = await Worker.create({
    connection,
    namespace: 'default',
    taskQueue: TASK_QUEUE,
    workflowsPath: require.resolve('./workflows'),
    activities: { processActivity },
    identity: workerId,
    maxConcurrentActivityTaskExecutions: ACTIVITY_CONCURRENCY_LIMIT,
  });

  const runPromise = worker.run();
  writeFileSync(readyFile, 'ready');

  console.log(`READY ${workerId} | queue=${TASK_QUEUE} | concurrency=${ACTIVITY_CONCURRENCY_LIMIT}`);

  await runPromise;
  await connection.close();
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
