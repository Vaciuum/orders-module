import assert from "node:assert/strict"
import { test } from "node:test"
import { formatDuration } from "./formatDuration.ts"

test("milliseconds read as minutes and two-digit seconds", () => {
	assert.equal(formatDuration(125_000), "2:05")
	assert.equal(formatDuration(600_000), "10:00")
})

test("rounds to the nearest second", () => {
	assert.equal(formatDuration(599_400), "9:59")
	assert.equal(formatDuration(599_500), "10:00")
})

test("time already past reads as zero, never negative", () => {
	assert.equal(formatDuration(0), "0:00")
	assert.equal(formatDuration(-5_000), "0:00")
})
