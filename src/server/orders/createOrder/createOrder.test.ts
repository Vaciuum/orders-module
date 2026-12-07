import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { test } from "node:test"
import { policy } from "../../policy.ts"
import { given } from "../../testing/given.ts"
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

test("creates an unpaid order that holds stock and the coupon until its deadline", async () => {
	await given.customer({ discountCoupons: [ten] })
	await given.product({ inStock: 5 })
	const order = await given.order({
		items: [{ productId: "prd_chair", quantity: 2 }],
		couponCode: "TEN",
	})
	assert.equal(order.paymentStatus, "unpaid")
	assert.equal(order.orderStatus, "pending")
	assert.deepEqual(order.actions, ["pay", "cancel"])
	assert.equal(
		Date.parse(order.expiresAt) - Date.parse(order.createdAt),
		policy.orderExpiryMs,
	)
	assert.equal(await read.stock("prd_chair"), 3)
	assert.equal(await read.couponHolder("TEN"), order.id)
})

test("the same idempotency key creates one order and takes stock once", async () => {
	await given.customer()
	await given.product({ inStock: 5 })
	const idempotencyKey = randomUUID()
	const first = await given.order({ idempotencyKey })
	const again = await given.order({ idempotencyKey })
	assert.equal(again.id, first.id)
	assert.equal(await read.stock("prd_chair"), 4)
})

test("one sold-out item cancels the whole order", async () => {
	await given.customer()
	await given.product({ inStock: 5 })
	await given.product({ id: "prd_lamp", name: "Lamp", inStock: 0 })
	const items = [
		{ productId: "prd_chair", quantity: 1 },
		{ productId: "prd_lamp", quantity: 1 },
	]
	await assert.rejects(
		given.order({ items }),
		refused({ code: "SOLD_OUT", product: "Lamp" }),
	)
	assert.equal(await read.stock("prd_chair"), 5)
	assert.equal(await read.orderCount(), 0)
})

test("a product that may sell when out of stock goes below zero", async () => {
	await given.customer()
	await given.product({ inStock: 1, allowSellingWhenOutOfStock: true })
	await given.order({ items: [{ productId: "prd_chair", quantity: 3 }] })
	assert.equal(await read.stock("prd_chair"), -2)
})
