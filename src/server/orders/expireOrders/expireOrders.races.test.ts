import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { test } from "node:test"
import { db } from "../../db/connection.ts"
import { orders } from "../../orders.ts"
import { payments } from "../../payments.ts"
import { clock } from "../../testing/clock.ts"
import { given } from "../../testing/given.ts"
import { read } from "../../testing/read.ts"
import { useTestDatabase } from "../../testing/useTestDatabase.ts"

useTestDatabase()

test("the sweep skips an order that a payment is holding", async () => {
	await given.customer()
	await given.product()
	const order = await given.order()
	await clock.pastDeadline(order.id)
	await db.transaction().execute(async (payment) => {
		await payment
			.selectFrom("orders")
			.select("id")
			.where("id", "=", order.id)
			.forUpdate()
			.execute()
		assert.equal(await orders.expireOrders(), 0)
	})
	assert.equal(await orders.expireOrders(), 1)
})

test("a payment racing the sweep after the deadline loses; stock comes back exactly once", async () => {
	await given.customer()
	await given.product({ inStock: 5 })
	const order = await given.order()
	await clock.pastDeadline(order.id)
	const payment = payments.payOrder({
		orderId: order.id,
		paymentMethod: "4242",
		idempotencyKey: randomUUID(),
	})
	const [paid] = await Promise.allSettled([payment, orders.expireOrders()])
	assert.equal(paid.status, "rejected")
	await orders.expireOrders() // the next sweep catches up on a row it skipped
	await orders.expireOrders()
	assert.equal(await read.stock("prd_chair"), 5)
})

test("Anna orders a chair while the sweep expires her old chair order: no deadlock", async () => {
	await given.customer()
	await given.product({ inStock: 10 })
	const stale = await Promise.all(
		Array.from({ length: 5 }, () => given.order()),
	)
	for (const order of stale) await clock.pastDeadline(order.id)
	await Promise.all([orders.expireOrders(), ...stale.map(() => given.order())])
	assert.equal(await read.stock("prd_chair"), 5)
	assert.equal((await read.customer("cus_anna")).abandonedOrdersCount, 5)
})
