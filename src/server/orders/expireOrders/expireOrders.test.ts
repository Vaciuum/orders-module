import assert from "node:assert/strict"
import { test } from "node:test"
import { db } from "../../db/connection.ts"
import { orders } from "../../orders.ts"
import { clock } from "../../testing/clock.ts"
import { given } from "../../testing/given.ts"
import { read } from "../../testing/read.ts"
import { useTestDatabase } from "../../testing/useTestDatabase.ts"
import { viewOrder } from "../viewOrder/viewOrder.ts"

useTestDatabase()
const ten = {
	code: "TEN",
	expired: false,
	discountPercentage: 10,
	category: null,
}

test("expires an unpaid order past its deadline, giving back its stock and coupon", async () => {
	await given.customer({ discountCoupons: [ten] })
	await given.product({ inStock: 5 })
	const order = await given.order({
		items: [{ productId: "prd_chair", quantity: 2 }],
		couponCode: "TEN",
	})
	await clock.pastDeadline(order.id)
	assert.equal(await orders.expireOrders(), 1)
	const expired = await viewOrder(db, order.id)
	assert.equal(expired.orderStatus, "abandoned")
	assert.deepEqual(
		expired.history.map((e) => [e.fromStatus, e.toStatus]),
		[["unpaid", "expired"]],
	)
	assert.equal(await read.stock("prd_chair"), 5)
	assert.equal(await read.couponHolder("TEN"), null)
	assert.equal((await read.customer("cus_anna")).abandonedOrdersCount, 1)
})

test("leaves orders before their deadline, and paid orders, alone", async () => {
	await given.customer()
	await given.product()
	await given.order()
	const paid = await given.paidOrder()
	await clock.pastDeadline(paid.id)
	assert.equal(await orders.expireOrders(), 0)
})

test("running the sweep again changes nothing more", async () => {
	await given.customer()
	await given.product({ inStock: 5 })
	const order = await given.order()
	await clock.pastDeadline(order.id)
	await orders.expireOrders()
	assert.equal(await orders.expireOrders(), 0)
	assert.equal(await read.stock("prd_chair"), 5)
	assert.equal((await read.customer("cus_anna")).abandonedOrdersCount, 1)
})
