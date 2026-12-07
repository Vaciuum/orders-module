import assert from "node:assert/strict"
import { test } from "node:test"
import { given } from "../../testing/given.ts"
import { read } from "../../testing/read.ts"
import { useTestDatabase } from "../../testing/useTestDatabase.ts"

useTestDatabase()

test("two customers racing for the last item: one wins, one is told it's sold out", async () => {
	await given.customer()
	await given.customer({ id: "cus_ben", email: "ben@example.com" })
	await given.product({ inStock: 1 })
	const results = await Promise.allSettled([
		given.order({ email: "anna@example.com" }),
		given.order({ email: "ben@example.com" }),
	])
	assert.deepEqual(results.map((r) => r.status).sort(), [
		"fulfilled",
		"rejected",
	])
	assert.equal(await read.stock("prd_chair"), 0)
})

test("orders taking the same products in opposite order never deadlock", async () => {
	await given.customer()
	await given.customer({ id: "cus_ben", email: "ben@example.com" })
	await given.product({ inStock: 100 })
	await given.product({ id: "prd_lamp", inStock: 100 })
	const chair = { productId: "prd_chair", quantity: 1 }
	const lamp = { productId: "prd_lamp", quantity: 1 }
	const rounds = Array.from({ length: 10 }, () => [
		given.order({ email: "anna@example.com", items: [chair, lamp] }),
		given.order({ email: "ben@example.com", items: [lamp, chair] }),
	])
	await Promise.all(rounds.flat())
	assert.equal(await read.stock("prd_chair"), 80)
	assert.equal(await read.stock("prd_lamp"), 80)
})
