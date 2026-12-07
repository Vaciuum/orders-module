import assert from "node:assert/strict"
import { execFile } from "node:child_process"
import { test } from "node:test"
import { promisify } from "node:util"

const run = promisify(execFile)
const timerUrl = new URL("./repeatingTimer.ts", import.meta.url).href

test("a failed run is logged, and the next run still happens", async () => {
	const script = `
		import { repeatingTimer } from "${timerUrl}"
		let runs = 0
		await repeatingTimer(0, async () => {
			runs += 1
			if (runs === 1) throw new Error("database is down")
			process.exit(0)
		})`
	const { stderr } = await run(process.execPath, [
		"--input-type=module",
		"--eval",
		script,
	])
	assert.match(stderr, /database is down/)
})
