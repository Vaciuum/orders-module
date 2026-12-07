import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { test } from "node:test"
import { payments } from "../../payments.ts"
import { given } from "../../testing/given.ts"
import { read } from "../../testing/read.ts"
import { refused } from "../../testing/refused.ts"
import { useTestDatabase } from "../../testing/useTestDatabase.ts"

useTestDatabase()
const refund = (orderId: string, idempotencyKey = randomUUID()) =>
	payments.refundOrder({ orderId, idempotencyKey })

test("a full refund returns stock and coupon and takes back the completed order", async () => {
	const paid = await given.paidOrder()
	assert.equal(await read.stock("prd_chair"), 3)
	const refunded = await refund(paid.id)
	assert.equal(refunded.paymentStatus, "refunded")
	assert.equal(refunded.orderStatus, "refunded")
	assert.deepEqual(refunded.actions, [])
	assert.deepEqual(
		refunded.payments.map((p) => [p.kind, p.outcome, p.provider]),
		[
			["charge", "succeeded", "simulatedCard"],
			["refund", "succeeded", "simulatedCard"],
		],
	)
	assert.equal(await read.stock("prd_chair"), 5)
	assert.equal(await read.couponHolder("TEN"), null)
	assert.equal((await read.customer("cus_anna")).completedOrdersCount, 0)
})

test("only a paid order can be refunded", async () => {
	await given.customer()
	await given.product()
	const unpaid = await given.order()
	await assert.rejects(
		refund(unpaid.id),
		refused({
			code: "WRONG_STATUS",
			from: "paid",
			to: "refunded",
			status: "unpaid",
		}),
	)
})

test("the same idempotency key refunds once", async () => {
	const paid = await given.paidOrder()
	const key = randomUUID()
	await refund(paid.id, key)
	const again = await refund(paid.id, key)
	assert.equal(again.payments.length, 2)
	assert.equal(await read.stock("prd_chair"), 5)
})
