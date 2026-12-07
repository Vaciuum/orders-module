import { setTimeout as sleep } from "node:timers/promises"

/** Runs `job`, waits `intervalMs`, and repeats for as long as the process lives.
 * A failed run is logged and the next run tries again: a database that is down for a moment must not end the loop. */
export async function repeatingTimer(
	intervalMs: number,
	job: () => Promise<unknown>,
) {
	for (;;) {
		try {
			await job()
		} catch (error) {
			console.error(error)
		}
		await sleep(intervalMs)
	}
}
