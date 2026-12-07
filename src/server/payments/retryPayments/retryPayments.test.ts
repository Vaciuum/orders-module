import assert from "node:assert/strict"
import { beforeEach, test } from "node:test"
import { db } from "../../db/connection.ts"
import { viewOrder } from "../../orders/viewOrder/viewOrder.ts"
import { orders } from "../../orders.ts"
import { payments } from "../../payments.ts"
import { cashier } from "../../testing/cashier.ts"
import { clock } from "../../testing/clock.ts"
import { given } from "../../testing/given.ts"
import { paying } from "../../testing/paying.ts"
import { useTestDatabase } from "../../testing/useTestDatabase.ts"

useTestDatabase()
const { pay, outcomes } = paying
const answering = cashier.providers("succeeded")

beforeEach(async () => {
	cashier.empty()
	await given.customer()
	await given.product()
})

test("a pending charge is resolved by re-sending it with the same key", async () => {
	const order = await given.order()
	await pay(order.id, cashier.providers("unreachable"))
	await clock.paymentsDue()
	assert.equal(await payments.retryPayments(answering), 1)
	assert.equal((await viewOrder(db, order.id)).paymentStatus, "paid")
	const [first, retry] = cashier.calls
	assert.equal(retry?.idempotencyKey, first?.idempotencyKey)
})

test("a call that isn't due yet is left alone", async () => {
	const order = await given.order()
	await pay(order.id, cashier.providers("unreachable"))
	assert.equal(await payments.retryPayments(answering), 0)
})

test("two workers resolve a pending charge once", async () => {
	const order = await given.order()
	await pay(order.id, cashier.providers("unreachable"))
	await clock.paymentsDue()
	cashier.empty()
	const handled = await Promise.all([
		payments.retryPayments(answering),
		payments.retryPayments(answering),
	])
	assert.equal(handled[0] + handled[1], 1)
	assert.equal(cashier.calls.length, 1)
})

test("money to give back that couldn't be sent is sent by the worker", async () => {
	const order = await given.order()
	const expire = async () => {
		await clock.pastDeadline(order.id)
		await orders.expireOrders()
	}
	const options = { refund: "unreachable" as const, duringCharge: expire }
	await pay(order.id, cashier.providers("succeeded", options))
	await clock.paymentsDue()
	await payments.retryPayments(answering)
	assert.deepEqual(outcomes(await viewOrder(db, order.id)), [
		["charge", "succeeded"],
		["refund", "succeeded"],
	])
})
