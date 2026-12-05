import assert from "node:assert/strict"
import { test } from "node:test"
import { percentOf } from "./percentOf.ts"

test("takes a percentage given in basis points", () => {
	assert.equal(percentOf(1_000, 2_000), 200)
})

test("rounds exactly half a cent up", () => {
	assert.equal(percentOf(50, 2_300), 12)
	assert.equal(percentOf(4, 1_250), 1)
})

test("rounds under half a cent down", () => {
	assert.equal(percentOf(49, 2_300), 11)
	assert.equal(percentOf(2, 2_000), 0)
})
