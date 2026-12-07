import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { beforeEach, test } from "node:test"
import { cashier } from "../../testing/cashier.ts"
import { given } from "../../testing/given.ts"
import { paying } from "../../testing/paying.ts"
import { refused } from "../../testing/refused.ts"
import { useTestDatabase } from "../../testing/useTestDatabase.ts"

useTestDatabase()
const { pay, outcomes } = paying

beforeEach(async () => {
	cashier.empty()
	await given.customer()
	await given.product()
})

test("a provider that can't be reached leaves the payment pending, and nothing is rolled back", async () => {
	const order = await given.order()
	const view = await pay(order.id, cashier.providers("unreachable"))
	assert.equal(view.paymentStatus, "unpaid")
	assert.deepEqual(outcomes(view), [["charge", "pending"]])
	assert.deepEqual(view.actions, [])
})

test("the same key while pending reaches the provider once", async () => {
	const order = await given.order()
	const [key, providers] = [randomUUID(), cashier.providers("pending")]
	await pay(order.id, providers, key)
	const again = await pay(order.id, providers, key)
	assert.equal(cashier.calls.length, 1)
	assert.deepEqual(outcomes(again), [["charge", "pending"]])
})

test("a second key while a charge is in flight is refused", async () => {
	const order = await given.order()
	const providers = cashier.providers("pending")
	await pay(order.id, providers)
	await assert.rejects(
		pay(order.id, providers),
		refused({ code: "PAYMENT_IN_PROGRESS" }),
	)
})
