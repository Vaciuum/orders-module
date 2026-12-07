import assert from "node:assert/strict"
import type { AddressInfo } from "node:net"
import { after, before, test } from "node:test"
import express from "express"
import type { Webhook } from "../../providers/Webhook.ts"
import { webhooks } from "./webhooks.ts"

const received: Webhook[] = []
const recorder = {
	parseWebhook: (webhook: Webhook) => {
		received.push(webhook)
		return undefined
	},
}
const server = express().use("/webhooks", webhooks({ recorder }, {})).listen(0)
const url = () =>
	`http://localhost:${(server.address() as AddressInfo).port}/webhooks/payments/recorder`

before(() => new Promise((ready) => server.once("listening", ready)))
after(() => server.close())

test("a provider gets the body exactly as sent, so it can check the signature over those bytes", async () => {
	const signed = '{"reference":"x",   "outcome":"succeeded"}'
	await fetch(url(), {
		method: "POST",
		headers: { "content-type": "application/json", signature: "abc" },
		body: signed,
	})
	const [webhook] = received
	assert.equal(webhook?.rawBody, signed)
	assert.deepEqual(webhook?.body, { reference: "x", outcome: "succeeded" })
	assert.equal(webhook?.headers.signature, "abc")
})
