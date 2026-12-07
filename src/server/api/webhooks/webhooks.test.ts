import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { beforeEach, test } from "node:test"
import { given } from "../../testing/given.ts"
import { read } from "../../testing/read.ts"
import { useDoors } from "../../testing/useDoors.ts"
import { useTestDatabase } from "../../testing/useTestDatabase.ts"

useTestDatabase()
const { rest, webhook } = useDoors()
const pendingCard = "4000 0025 0000 3155"

beforeEach(async () => {
	await given.customer()
	await given.product()
})

test("the simulated provider's webhook completes a payment that was waiting for the bank", async () => {
	const order = await given.order()
	const key = randomUUID()
	const payment = { paymentMethod: pendingCard, idempotencyKey: key }
	const pending = await (
		await rest(`/orders/${order.id}/payments`, payment)
	).json()
	assert.equal(pending.paymentStatus, "unpaid")
	const answer = { reference: `sim_charge_${key}`, outcome: "succeeded" }
	const delivered = await webhook("/payments/simulatedCard", answer)
	assert.equal(delivered.status, 204)
	const paid = await (await rest(`/orders/${order.id}`)).json()
	assert.equal(paid.paymentStatus, "paid")
})

test("a webhook for an unknown provider, an unreadable body or an unknown payment is refused", async () => {
	const answer = { reference: "sim_charge_unknown", outcome: "succeeded" }
	assert.equal((await webhook("/payments/nobody", answer)).status, 404)
	assert.equal((await webhook("/payments/constructor", answer)).status, 404)
	assert.equal(
		(await webhook("/payments/simulatedCard", { odd: 1 })).status,
		400,
	)
	assert.equal((await webhook("/payments/simulatedCard", answer)).status, 404)
})

test("the email service's webhook reports a delivery", async () => {
	await given.paidOrder()
	const [email] = await read.notifications()
	const delivered = { dedupeKey: email?.dedupeKey, status: "delivered" }
	const answered = await webhook("/notifications/email", delivered)
	assert.equal(answered.status, 204)
	assert.equal((await read.notifications())[0]?.delivery, "delivered")
})

test("an email webhook for an unknown channel, an unreadable body or an unknown email is refused", async () => {
	const unknown = { dedupeKey: "999:email", status: "delivered" }
	const status = async (path: string, body: object) =>
		(await webhook(`/notifications/${path}`, body)).status
	assert.equal(await status("sms", unknown), 404)
	assert.equal(await status("email", { odd: 1 }), 400)
	assert.equal(await status("email", unknown), 404)
})
