import { setTimeout as sleep } from "node:timers/promises"

/** Runs `job`, waits `intervalMs`, and repeats for as long as the process lives. */
export async function every(intervalMs: number, job: () => Promise<unknown>) {
	for (;;) {
		await job()
		await sleep(intervalMs)
	}
}
