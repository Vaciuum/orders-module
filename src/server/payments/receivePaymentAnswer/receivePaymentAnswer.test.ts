import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { beforeEach, test } from "node:test"
import { readEnv } from "#lib/readEnv/readEnv.ts"
import { db } from "../../db/connection.ts"
import { viewOrder } from "../../orders/viewOrder/viewOrder.ts"
import { payments } from "../../payments.ts"
import { cashier } from "../../testing/cashier.ts"
import { given } from "../../testing/given.ts"
import { paying } from "../../testing/paying.ts"
import { read } from "../../testing/read.ts"
import { useTestDatabase } from "../../testing/useTestDatabase.ts"

useTestDatabase()
const provider = readEnv("PAYMENT_PROVIDER")
const providers = cashier.providers("pending")

const pendingCharge = async () => {
	const [order, key] = [await given.order(), randomUUID()]
	await paying.pay(order.id, providers, key)
	return { orderId: order.id, reference: `test_charge_${key}` }
}

beforeEach(async () => {
	await given.customer()
	await given.product()
})

test("a webhook's final answer marks the pending order paid", async () => {
	const { orderId, reference } = await pendingCharge()
	const answer = { reference, outcome: "succeeded" as const }
	assert.equal(
		await payments.receivePaymentAnswer(provider, answer, providers),
		true,
	)
	assert.equal((await viewOrder(db, orderId)).paymentStatus, "paid")
})

test("the same webhook twice ends in the same state", async () => {
	const { orderId, reference } = await pendingCharge()
	const answer = { reference, outcome: "succeeded" as const }
	await payments.receivePaymentAnswer(provider, answer, providers)
	assert.equal(
		await payments.receivePaymentAnswer(provider, answer, providers),
		true,
	)
	const view = await viewOrder(db, orderId)
	assert.deepEqual(paying.outcomes(view), [["charge", "succeeded"]])
	assert.equal((await read.customer("cus_anna")).completedOrdersCount, 1)
})

test("a declined answer leaves the order unpaid and payable again", async () => {
	const { orderId, reference } = await pendingCharge()
	const answer = { reference, outcome: "failed" as const }
	await payments.receivePaymentAnswer(provider, answer, providers)
	const view = await viewOrder(db, orderId)
	assert.equal(view.paymentStatus, "unpaid")
	assert.deepEqual(view.actions, ["pay", "cancel"])
})

test("a reference that isn't ours is not applied", async () => {
	const answer = {
		reference: "test_charge_unknown",
		outcome: "succeeded" as const,
	}
	assert.equal(
		await payments.receivePaymentAnswer(provider, answer, providers),
		false,
	)
})
