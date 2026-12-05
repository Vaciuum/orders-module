import assert from "node:assert/strict"
import { test } from "node:test"
import { senders } from "./notification.ts"

test("there is a sender for every channel the transitions use", () => {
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
		await assert.doesNotReject(sender.send(message))
	})
}
