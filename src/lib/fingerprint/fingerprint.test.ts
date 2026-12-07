import assert from "node:assert/strict"
import { test } from "node:test"
import { fingerprint } from "./fingerprint.ts"

test("the same request gives the same fingerprint, whatever order its fields come in", () => {
	const items = [{ productId: "a", quantity: 1 }]
	assert.equal(
		fingerprint({ email: "x", items }),
		fingerprint({ items, email: "x" }),
	)
})

test("a different request gives a different fingerprint", () => {
	const one = [{ productId: "a", quantity: 1 }]
	const two = [{ productId: "a", quantity: 2 }]
	assert.notEqual(fingerprint({ items: one }), fingerprint({ items: two }))
})
