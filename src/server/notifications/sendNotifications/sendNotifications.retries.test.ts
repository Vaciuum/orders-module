import assert from "node:assert/strict"
import { beforeEach, test } from "node:test"
import { sql } from "kysely"
import { db } from "../../db/connection.ts"
import { notifications } from "../../notifications.ts"
import { policy } from "../../policy.ts"
import { clock } from "../../testing/clock.ts"
import { given } from "../../testing/given.ts"
import { mailbox } from "../../testing/mailbox.ts"
import { read } from "../../testing/read.ts"
import { useTestDatabase } from "../../testing/useTestDatabase.ts"

useTestDatabase()

beforeEach(async () => {
	mailbox.empty()
	await given.paidOrder()
})

test("a failed send keeps the payment and is retried once due", async () => {
	await notifications.sendNotifications(mailbox.failing)
	const [failed] = await read.notifications()
	assert.equal(failed?.attempts, 1)
	assert.equal(failed?.lastError, "mail server down")
	assert.ok(Number(failed?.nextAttemptAt) > Date.now())
	assert.equal((await read.customer("cus_anna")).completedOrdersCount, 1)
	await notifications.sendNotifications(mailbox.working)
	assert.equal(mailbox.sent.length, 0, "not due yet")
	await clock.notificationsDue()
	await notifications.sendNotifications(mailbox.working)
	assert.equal(mailbox.sent.length, 1)
})

test("a failing email keeps being retried until it is sent, never waiting past the longest wait", async () => {
	await sql`UPDATE notifications SET attempts = 20`.execute(db)
	await notifications.sendNotifications(mailbox.failing)
	const [failed] = await read.notifications()
	const waitMs = Number(failed?.nextAttemptAt) - Date.now()
	assert.ok(waitMs > 0 && waitMs <= policy.notificationLongestRetryMs)
	await clock.notificationsDue()
	await notifications.sendNotifications(mailbox.working)
	assert.equal(mailbox.sent.length, 1)
})

test("an email the service refuses for good is marked bounced and never tried again", async () => {
	await notifications.sendNotifications(mailbox.refusing)
	const [refused] = await read.notifications()
	assert.equal(refused?.delivery, "bounced")
	await clock.notificationsDue()
	await notifications.sendNotifications(mailbox.working)
	assert.equal(mailbox.sent.length, 0)
})
