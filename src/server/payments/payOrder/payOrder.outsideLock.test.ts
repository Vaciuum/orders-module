import assert from "node:assert/strict"
import { beforeEach, test } from "node:test"
import { db } from "../../db/connection.ts"
import { orders } from "../../orders.ts"
import { cashier } from "../../testing/cashier.ts"
import { clock } from "../../testing/clock.ts"
import { given } from "../../testing/given.ts"
import { paying } from "../../testing/paying.ts"
import { read } from "../../testing/read.ts"
import { useTestDatabase } from "../../testing/useTestDatabase.ts"

useTestDatabase()
const { pay, outcomes } = paying

beforeEach(async () => {
	cashier.empty()
	await given.customer()
	await given.product()
})

test("the provider is called with no lock held on the order", async () => {
	const order = await given.order()
	const lockNow = () =>
		db
			.selectFrom("orders")
			.select("id")
			.where("id", "=", order.id)
			.forUpdate()
			.noWait()
			.execute()
	const providers = cashier.providers("succeeded", { duringCharge: lockNow })
	assert.equal((await pay(order.id, providers)).paymentStatus, "paid")
})

test("money that lands after the deadline is given back once, and the order stays expired", async () => {
	const stockBefore = await read.stock("prd_chair")
	const order = await given.order()
	const expire = async () => {
		await clock.pastDeadline(order.id)
		await orders.expireOrders()
	}
	const providers = cashier.providers("succeeded", { duringCharge: expire })
	const view = await pay(order.id, providers)
	assert.equal(view.paymentStatus, "expired")
	assert.deepEqual(outcomes(view), [
		["charge", "succeeded"],
		["refund", "succeeded"],
	])
	assert.deepEqual(
		cashier.calls.map((call) => call.kind),
		["charge", "refund"],
	)
	assert.equal(await read.stock("prd_chair"), stockBefore)
})
