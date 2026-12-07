import assert from "node:assert/strict"
import { beforeEach, test } from "node:test"
import { orders } from "../../orders.ts"
import { cashier } from "../../testing/cashier.ts"
import { given } from "../../testing/given.ts"
import { paying } from "../../testing/paying.ts"
import { read } from "../../testing/read.ts"
import { refused } from "../../testing/refused.ts"
import { useTestDatabase } from "../../testing/useTestDatabase.ts"

useTestDatabase()
const ten = {
	code: "TEN",
	expired: false,
	discountPercentage: 10,
	category: null,
}
const cancel = (orderId: string) => orders.cancelOrder({ orderId })

beforeEach(async () => {
	await given.customer({ discountCoupons: [ten] })
	await given.product()
})

test("cancelling an unpaid order gives back its stock and coupon, and counts it as abandoned", async () => {
	const stockBefore = await read.stock("prd_chair")
	const order = await given.order({ couponCode: "TEN" })
	assert.deepEqual(order.actions, ["pay", "cancel"])
	const cancelled = await cancel(order.id)
	assert.equal(cancelled.paymentStatus, "cancelled")
	assert.equal(cancelled.orderStatus, "cancelled")
	assert.deepEqual(cancelled.actions, [])
	assert.equal(await read.stock("prd_chair"), stockBefore)
	assert.equal(await read.couponHolder("TEN"), null)
	assert.equal((await read.customer("cus_anna")).abandonedOrdersCount, 1)
})

test("cancelling twice ends in the same state", async () => {
	const order = await given.order()
	await cancel(order.id)
	assert.equal((await cancel(order.id)).paymentStatus, "cancelled")
	assert.equal((await read.customer("cus_anna")).abandonedOrdersCount, 1)
})

test("a paid order can't be cancelled; it can be refunded", async () => {
	const order = await given.order()
	await paying.pay(order.id, cashier.providers("succeeded"))
	await assert.rejects(
		cancel(order.id),
		refused({
			code: "WRONG_STATUS",
			from: "unpaid",
			to: "cancelled",
			status: "paid",
		}),
	)
})

test("an order with a payment in flight can't be cancelled", async () => {
	const order = await given.order()
	await paying.pay(order.id, cashier.providers("pending"))
	await assert.rejects(
		cancel(order.id),
		refused({ code: "PAYMENT_IN_PROGRESS" }),
	)
})
