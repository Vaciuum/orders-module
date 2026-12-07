import assert from "node:assert/strict"
import { test } from "node:test"
import { applyRate } from "./applyRate.ts"

test("takes a percentage given in basis points", () => {
	assert.equal(applyRate(1_000, 2_000), 200)
})

test("rounds exactly half a cent up", () => {
	assert.equal(applyRate(50, 2_300), 12)
	assert.equal(applyRate(4, 1_250), 1)
})

test("rounds under half a cent down", () => {
	assert.equal(applyRate(49, 2_300), 11)
	assert.equal(applyRate(2, 2_000), 0)
})
