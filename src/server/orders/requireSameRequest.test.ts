import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { beforeEach, test } from "node:test"
import { payments } from "../payments.ts"
import { cashier } from "../testing/cashier.ts"
import { given } from "../testing/given.ts"
import { paying } from "../testing/paying.ts"
import { refused } from "../testing/refused.ts"
import { useTestDatabase } from "../testing/useTestDatabase.ts"

useTestDatabase()
const reused = refused({ code: "KEY_REUSED" })
const twoChairs = [{ productId: "prd_chair", quantity: 2 }]

beforeEach(async () => {
	await given.customer()
	await given.product({ inStock: 5 })
})

test("a key reused for a different order is refused, not answered with the first order", async () => {
	const idempotencyKey = randomUUID()
	await given.order({ idempotencyKey })
	await assert.rejects(
		given.order({ idempotencyKey, items: twoChairs }),
		reused,
	)
})

test("a key reused with a different card is refused", async () => {
	const order = await given.order()
	const providers = cashier.providers("failed")
	const idempotencyKey = randomUUID()
	await paying.pay(order.id, providers, idempotencyKey)
	const otherCard = { orderId: order.id, paymentMethod: "4242", idempotencyKey }
	await assert.rejects(payments.payOrder(otherCard, providers), reused)
})

test("a payment's key reused to ask for a refund is refused", async () => {
	const order = await given.order()
	const providers = cashier.providers("succeeded")
	const idempotencyKey = randomUUID()
	await paying.pay(order.id, providers, idempotencyKey)
	const refund = { orderId: order.id, idempotencyKey }
	await assert.rejects(payments.refundOrder(refund, providers), reused)
})
