import assert from "node:assert/strict"
import { test } from "node:test"
import { runUntilEmpty } from "./runUntilEmpty.ts"

test("runs the step until it has nothing left, and counts what it did", async () => {
	const queue = ["a", "b", "c"]
	const step = async () => queue.shift() !== undefined
	assert.equal(await runUntilEmpty(step), 3)
	assert.deepEqual(queue, [])
})

test("an empty queue does nothing", async () => {
	assert.equal(await runUntilEmpty(async () => false), 0)
})
