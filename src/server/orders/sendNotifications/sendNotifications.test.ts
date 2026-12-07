import assert from "node:assert/strict"
import { beforeEach, test } from "node:test"
import { orders } from "../../orders.ts"
import { given } from "../../testing/given.ts"
import { mailbox } from "../../testing/mailbox.ts"
import { read } from "../../testing/read.ts"
import { useTestDatabase } from "../../testing/useTestDatabase.ts"

useTestDatabase()

beforeEach(async () => {
	mailbox.empty()
	await given.paidOrder()
})

test("sends the confirmation with lines, discount, VAT and total, then marks it sent", async () => {
	await orders.sendNotifications(mailbox.working)
	const [email] = mailbox.sent
	assert.equal(email?.to, "anna@example.com")
	for (const detail of [
		"2 × Oak chair",
		"£200.00",
		"TEN",
		"-£20.00",
		"20%",
		"£36.00",
		"£216.00",
	]) {
		assert.ok(email?.body.includes(detail), `email shows ${detail}`)
	}
	assert.notEqual((await read.notifications())[0]?.sentAt, null)
})

test("two workers send each email once", async () => {
	await Promise.all([
		orders.sendNotifications(mailbox.working),
		orders.sendNotifications(mailbox.working),
	])
	assert.equal(mailbox.sent.length, 1)
})
