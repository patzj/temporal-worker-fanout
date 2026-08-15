# Temporal worker activity distribution

I wrote this example after wondering whether activities from one workflow run could be handled by different workers. They can, and Temporal documents the behavior in its [task queue documentation](https://docs.temporal.io/task-queue): several workers may poll the same queue, and any compatible worker may pick up a task.

This repository is a small runnable example. One workflow schedules 12 three-second activities at the same time. Docker Compose runs three replicas of the worker, all polling the same task queue. Each replica runs one SDK Worker that can execute one activity at a time. Across the three replicas, at most three activities can run at once, so the work takes about four waves.

The assignment is not round-robin. Which worker receives a particular activity can change from run to run.

## Run

You need Docker with Compose support.

```bash
docker compose up --build --abort-on-container-exit --exit-code-from starter
```

The command starts Temporal and three worker replicas, waits for them, runs one workflow, and stops everything when the workflow finishes.

The Temporal UI is available at <http://localhost:8233> while the example is running.

## Output

Each activity prints a line when it starts and another when it finishes:

```text
START activity-1 | worker-ed575713832f | run=01a005ee-... | started=2026-08-15T14:00:00.000Z
START activity-2 | worker-126118f3e3e5 | run=01a005ee-... | started=2026-08-15T14:00:00.008Z
START activity-3 | worker-1e5acb76e923 | run=01a005ee-... | started=2026-08-15T14:00:00.011Z
DONE  activity-1 | worker-ed575713832f | run=01a005ee-... | completed=2026-08-15T14:00:03.003Z
DONE  activity-2 | worker-126118f3e3e5 | run=01a005ee-... | completed=2026-08-15T14:00:03.010Z
DONE  activity-3 | worker-1e5acb76e923 | run=01a005ee-... | completed=2026-08-15T14:00:03.014Z
```

The run ID is the same on every line because all 12 activities belong to the same workflow run. The worker IDs differ, and several `START` lines appear before the corresponding `DONE` lines.

At the end, the starter prints which worker handled each activity. A shortened table looks like this:

```text
=== WORKFLOW RUN ===
Run ID: 01a005ee-...

=== ACTIVITY ASSIGNMENTS ===
┌─────────┬───────────────┬───────────────────────┐
│ (index) │ activity      │ worker                │
├─────────┼───────────────┼───────────────────────┤
│ 0       │ 'activity-1'  │ 'worker-ed575713832f' │
│ 1       │ 'activity-2'  │ 'worker-126118f3e3e5' │
│ 2       │ 'activity-3'  │ 'worker-1e5acb76e923' │
└─────────┴───────────────┴───────────────────────┘
```

## Where to look

[`src/workflows.ts`](src/workflows.ts) uses `Promise.all` to schedule the activities concurrently. [`src/worker.ts`](src/worker.ts) sets `maxConcurrentActivityTaskExecutions` to `1`. [`docker-compose.yml`](docker-compose.yml) runs three copies of that worker.

There is no queue or load-balancing code in the application. Temporal's task queue holds pending work, and workers poll it when they have capacity. Temporal describes this in the [task queue](https://docs.temporal.io/task-queue) and [worker](https://docs.temporal.io/workers) documentation. The TypeScript SDK documents `maxConcurrentActivityTaskExecutions` as the maximum number of activity tasks a Worker may execute concurrently in [`WorkerOptions`](https://typescript.temporal.io/api/interfaces/worker.WorkerOptions#maxconcurrentactivitytaskexecutions).

This uses Temporal's development server and is meant for local use, not as a production setup.

## License

[MIT](LICENSE)
