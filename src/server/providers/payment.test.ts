import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { test } from "node:test"
import { paymentProviders } from "./payment.ts"

const outcomes = ["succeeded", "failed"]
const money = () => ({
	amountMinor: 1_000,
	currency: "GBP",
	idempotencyKey: randomUUID(),
})

for (const [name, provider] of Object.entries(paymentProviders)) {
	test(`${name}: a charge has an outcome, and a reference only when it succeeded`, async () => {
		const charged = await provider.charge({
			...money(),
			paymentMethod: "4242 4242 4242 4242",
		})
		assert.ok(outcomes.includes(charged.outcome))
		assert.equal(charged.reference !== null, charged.outcome === "succeeded")
	})

	test(`${name}: the same idempotency key gives the same charge`, async () => {
		const request = { ...money(), paymentMethod: "4242 4242 4242 4242" }
		assert.deepEqual(
			await provider.charge(request),
			await provider.charge(request),
		)
	})

	test(`${name}: a refund of a charge has an outcome`, async () => {
		const refunded = await provider.refund({
			...money(),
			reference: "any_charge",
		})
		assert.ok(outcomes.includes(refunded.outcome))
	})
}

test("simulatedCard approves a card ending 4242 and declines one ending 0002", async () => {
	const { simulatedCard } = paymentProviders
	assert.equal(
		(await simulatedCard?.charge({ ...money(), paymentMethod: "4242" }))
			?.outcome,
		"succeeded",
	)
	assert.equal(
		(await simulatedCard?.charge({ ...money(), paymentMethod: "0002" }))
			?.outcome,
		"failed",
	)
})
