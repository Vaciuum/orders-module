import assert from "node:assert/strict"
import { test } from "node:test"
import { retryDelay } from "./retryDelay.ts"

test("the wait doubles with each failed attempt", () => {
	assert.equal(retryDelay(0, 5_000), 5_000)
	assert.equal(retryDelay(1, 5_000), 10_000)
	assert.equal(retryDelay(3, 5_000), 40_000)
})

test("the wait never grows past the longest one given", () => {
	assert.equal(retryDelay(10, 5_000, 60_000), 60_000)
})
