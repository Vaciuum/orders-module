import assert from "node:assert/strict"
import { test } from "node:test"
import type { Sender } from "../../providers/notifications/contract.ts"
import { recipientsFor } from "./recipientsFor.ts"

const anna = {
	id: "cus_anna",
	name: "Anna",
	email: "anna@example.com",
	deliveryCountry: "GB",
	orderCurrency: "GBP",
	completedOrdersCount: 0,
	abandonedOrdersCount: 0,
}

const senderTo = (recipientFor: Sender["recipientFor"]): Sender => ({
	send: async () => "accepted",
	parseWebhook: () => undefined,
	recipientFor,
})

test("each channel's own sender decides who it sends to", () => {
	const senders = {
		email: senderTo(({ email }) => email),
		post: senderTo(({ name }) => `${name}, by post`),
	}
	assert.deepEqual(recipientsFor(anna, ["email", "post"], senders), [
		{ channel: "email", recipient: "anna@example.com" },
		{ channel: "post", recipient: "Anna, by post" },
	])
})

test("a channel with no address for this customer is skipped", () => {
	const senders = {
		email: senderTo(({ email }) => email),
		sms: senderTo(() => undefined),
	}
	assert.deepEqual(recipientsFor(anna, ["email", "sms"], senders), [
		{ channel: "email", recipient: "anna@example.com" },
	])
})
