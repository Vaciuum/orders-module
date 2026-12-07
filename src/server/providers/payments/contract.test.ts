import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { test } from "node:test"
import { paymentProviders } from "./installed.ts"

const outcomes = ["succeeded", "failed", "pending"]
const money = () => ({
	amountMinor: 1_000,
	currency: "GBP",
	idempotencyKey: randomUUID(),
})
const card = (paymentMethod: string) => ({ ...money(), paymentMethod })

for (const [name, provider] of Object.entries(paymentProviders)) {
	test(`${name}: a charge has an outcome, and a reference unless it was declined`, async () => {
		const charged = await provider.charge(card("4242 4242 4242 4242"))
		assert.ok(outcomes.includes(charged.outcome))
		assert.equal(charged.reference === null, charged.outcome === "failed")
	})

	test(`${name}: the same idempotency key gives the same charge`, async () => {
		const request = card("4242 4242 4242 4242")
		assert.deepEqual(
			await provider.charge(request),
			await provider.charge(request),
		)
	})

	test(`${name}: a refund of a charge has an outcome`, async () => {
		const refunded = await provider.refund({ ...money(), reference: "any" })
		assert.ok(outcomes.includes(refunded.outcome))
	})

	test(`${name}: a webhook it didn't send is not read as an answer`, () => {
		const forged = {
			headers: {},
			rawBody: '{"surprise":true}',
			body: { surprise: true },
		}
		assert.equal(provider.parseWebhook(forged), undefined)
	})
}

test("simulatedCard: 4242 is approved, 0002 declined, and 3155 waits for the bank", async () => {
	const outcome = async (number: string) =>
		(await paymentProviders.simulatedCard?.charge(card(number)))?.outcome
	assert.equal(await outcome("4242"), "succeeded")
	assert.equal(await outcome("0002"), "failed")
	assert.equal(await outcome("3155"), "pending")
})

test("simulatedCard: its webhook reads as the final answer for its reference", () => {
	const body = { reference: "sim_charge_1", outcome: "succeeded" }
	assert.deepEqual(
		paymentProviders.simulatedCard?.parseWebhook({
			headers: {},
			rawBody: JSON.stringify(body),
			body,
		}),
		body,
	)
})
