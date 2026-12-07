import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { beforeEach, test } from "node:test"
import { db } from "../../db/connection.ts"
import { viewOrder } from "../../orders/viewOrder/viewOrder.ts"
import { payments } from "../../payments.ts"
import { clock } from "../../testing/clock.ts"
import { given } from "../../testing/given.ts"
import { read } from "../../testing/read.ts"
import { refused } from "../../testing/refused.ts"
import { useTestDatabase } from "../../testing/useTestDatabase.ts"

useTestDatabase()
const approved = "4242 4242 4242 4242"
const declined = "4000 0000 0000 0002"
const pay = (
	orderId: string,
	paymentMethod: string,
	idempotencyKey = randomUUID(),
) => payments.payOrder({ orderId, paymentMethod, idempotencyKey })

beforeEach(async () => {
	await given.customer()
	await given.product()
})

test("a successful payment completes the order and queues the confirmation email", async () => {
	const paid = await pay((await given.order()).id, approved)
	assert.equal(paid.paymentStatus, "paid")
	assert.equal(paid.orderStatus, "completed")
	assert.deepEqual(paid.actions, ["refund"])
	assert.deepEqual(
		paid.payments.map((p) => [p.kind, p.outcome, p.provider]),
		[["charge", "succeeded", "simulatedCard"]],
	)
	assert.equal((await read.customer("cus_anna")).completedOrdersCount, 1)
	const [email] = await read.notifications()
	assert.equal(email?.recipient, "anna@example.com")
	assert.equal(email?.sentAt, null)
})

test("a declined card leaves the order unpaid, and the customer can try again", async () => {
	const order = await given.order()
	const declinedOnce = await pay(order.id, declined)
	assert.equal(declinedOnce.paymentStatus, "unpaid")
	assert.equal(declinedOnce.payments[0]?.outcome, "failed")
	assert.equal((await pay(order.id, approved)).paymentStatus, "paid")
})

test("the same idempotency key pays once", async () => {
	const order = await given.order()
	const key = randomUUID()
	await pay(order.id, approved, key)
	const again = await pay(order.id, approved, key)
	assert.equal(again.payments.length, 1)
	assert.equal((await read.notifications()).length, 1)
})

test("an order past its deadline reads as expired and can't be paid", async () => {
	const order = await given.order()
	await clock.pastDeadline(order.id)
	assert.equal((await viewOrder(db, order.id)).paymentStatus, "expired")
	await assert.rejects(
		pay(order.id, approved),
		refused({
			code: "WRONG_STATUS",
			from: "unpaid",
			to: "paid",
			status: "expired",
		}),
	)
})
