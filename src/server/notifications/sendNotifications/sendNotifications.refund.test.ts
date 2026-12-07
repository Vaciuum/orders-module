import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { beforeEach, test } from "node:test"
import { notifications } from "../../notifications.ts"
import { payments } from "../../payments.ts"
import { given } from "../../testing/given.ts"
import { mailbox } from "../../testing/mailbox.ts"
import { useTestDatabase } from "../../testing/useTestDatabase.ts"

useTestDatabase()
beforeEach(() => mailbox.empty())

test("a refund sends its own email with the amount going back", async () => {
	const paid = await given.paidOrder()
	await payments.refundOrder({ orderId: paid.id, idempotencyKey: randomUUID() })
	await notifications.sendNotifications(mailbox.working)
	assert.equal(mailbox.sent.length, 2)
	const refund = mailbox.sent.find((email) => email.subject.includes("refund"))
	assert.ok(refund?.body.includes("£216.00"))
})
