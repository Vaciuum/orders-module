import assert from "node:assert/strict"
import { test } from "node:test"
import { senders } from "./installed.ts"

test("there is a sender for every channel the statusChanges use", () => {
	assert.ok("email" in senders)
})

for (const [channel, sender] of Object.entries(senders)) {
	test(`${channel}: sends a message`, async () => {
		const message = {
			to: "anna@example.com",
			subject: "Hello",
			body: "Body",
			dedupeKey: "1:test",
		}
		assert.equal(await sender.send(message), "accepted")
	})

	test(`${channel}: a webhook it didn't send is not read as a report`, () => {
		const forged = {
			headers: {},
			rawBody: '{"surprise":true}',
			body: { surprise: true },
		}
		assert.equal(sender.parseWebhook(forged), undefined)
	})
}

test("email: its webhook reads as a delivery report for one of our emails", () => {
	const body = { dedupeKey: "1:email", status: "delivered" }
	assert.deepEqual(
		senders.email?.parseWebhook({
			headers: {},
			rawBody: JSON.stringify(body),
			body,
		}),
		body,
	)
})

test("email: sends to the customer's email address", () => {
	const anna = {
		id: "cus_anna",
		name: "Anna",
		email: "anna@example.com",
		deliveryCountry: "GB",
		orderCurrency: "GBP",
		completedOrdersCount: 0,
		abandonedOrdersCount: 0,
	}
	assert.equal(senders.email?.recipientFor(anna), "anna@example.com")
})

test("email: a broken address is refused for good, not retried", async () => {
	const message = {
		to: "anna@@",
		subject: "Hi",
		body: "Hi",
		dedupeKey: "1:email",
	}
	assert.equal(await senders.email?.send(message), "refused")
})

test("email: the same dedupe key is sent once, and the repeat is still answered accepted", async (t) => {
	const printed = t.mock.method(console, "log", () => {})
	const message = {
		to: "anna@example.com",
		subject: "Hi",
		body: "Hi",
		dedupeKey: "7:email",
	}
	assert.equal(await senders.email?.send(message), "accepted")
	assert.equal(await senders.email?.send(message), "accepted")
	assert.equal(printed.mock.callCount(), 1)
})
