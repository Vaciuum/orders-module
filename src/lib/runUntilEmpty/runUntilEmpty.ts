/** Runs `step` until it reports there was nothing left to do; returns how many times it did something. */
export async function runUntilEmpty(step: () => Promise<boolean>) {
	let done = 0
	while (await step()) done += 1
	return done
}
