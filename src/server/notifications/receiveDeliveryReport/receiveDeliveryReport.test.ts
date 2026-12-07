import assert from "node:assert/strict"
import { beforeEach, test } from "node:test"
import { notifications } from "../../notifications.ts"
import { given } from "../../testing/given.ts"
import { mailbox } from "../../testing/mailbox.ts"
import { read } from "../../testing/read.ts"
import { useTestDatabase } from "../../testing/useTestDatabase.ts"

useTestDatabase()
type Status = "delivered" | "bounced"
const report = (dedupeKey: string, status: Status) =>
	notifications.receiveDeliveryReport("email", { dedupeKey, status })
const theEmail = async () => (await read.notifications())[0]
const keyOfTheEmail = async () => String((await theEmail())?.dedupeKey)

beforeEach(async () => {
	mailbox.empty()
	await given.paidOrder()
})

test("a delivery report is kept on the email it names", async () => {
	await notifications.sendNotifications(mailbox.working)
	assert.equal(await report(await keyOfTheEmail(), "delivered"), true)
	assert.equal((await theEmail())?.delivery, "delivered")
})

test("a bounce is kept, so a failed delivery is visible", async () => {
	await notifications.sendNotifications(mailbox.working)
	await report(await keyOfTheEmail(), "bounced")
	assert.equal((await theEmail())?.delivery, "bounced")
})

test("the same report twice ends in the same state", async () => {
	await notifications.sendNotifications(mailbox.working)
	const key = await keyOfTheEmail()
	await report(key, "delivered")
	const first = await theEmail()
	assert.equal(await report(key, "delivered"), true)
	assert.deepEqual(await theEmail(), first)
})

test("an email reported delivered before it was marked sent isn't sent again", async () => {
	await report(await keyOfTheEmail(), "delivered")
	await notifications.sendNotifications(mailbox.working)
	assert.equal(mailbox.sent.length, 0)
	assert.ok((await theEmail())?.sentAt)
})

test("a report for an email that isn't ours is not applied", async () => {
	assert.equal(await report("999:email", "delivered"), false)
})
