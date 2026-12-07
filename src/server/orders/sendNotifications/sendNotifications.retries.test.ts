import assert from "node:assert/strict"
import { beforeEach, test } from "node:test"
import { sql } from "kysely"
import { db } from "../../db/connection.ts"
import { orders } from "../../orders.ts"
import { policy } from "../../policy.ts"
import { given } from "../../testing/given.ts"
import { mailbox } from "../../testing/mailbox.ts"
import { read } from "../../testing/read.ts"
import { useTestDatabase } from "../../testing/useTestDatabase.ts"

useTestDatabase()
const makeDue = () =>
	sql`UPDATE notifications SET next_attempt_at = now()`.execute(db)

beforeEach(async () => {
	mailbox.empty()
	await given.paidOrder()
})

test("a failed send keeps the payment and is retried once due", async () => {
	await orders.sendNotifications(mailbox.failing)
	const [failed] = await read.notifications()
	assert.equal(failed?.attempts, 1)
	assert.equal(failed?.lastError, "mail server down")
	assert.ok(Number(failed?.nextAttemptAt) > Date.now())
	assert.equal((await read.customer("cus_anna")).completedOrdersCount, 1)
	await orders.sendNotifications(mailbox.working)
	assert.equal(mailbox.sent.length, 0, "not due yet")
	await makeDue()
	await orders.sendNotifications(mailbox.working)
	assert.equal(mailbox.sent.length, 1)
})

test("gives up after the maximum attempts and leaves the row visible", async () => {
	await sql`UPDATE notifications SET attempts = ${policy.notificationMaxAttempts - 1}`.execute(
		db,
	)
	await orders.sendNotifications(mailbox.failing)
	await makeDue()
	await orders.sendNotifications(mailbox.working)
	assert.equal(mailbox.sent.length, 0)
	assert.equal(
		(await read.notifications())[0]?.attempts,
		policy.notificationMaxAttempts,
	)
})
