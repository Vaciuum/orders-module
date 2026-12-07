import assert from "node:assert/strict"
import { test } from "node:test"
import { statusChanges } from "../orders/changeStatus/statusChanges.ts"
import { messages } from "./messages.ts"

test("every status change that notifies has a message, found by its file name", () => {
	const notifying = statusChanges.filter((change) => change.notify.length > 0)
	assert.ok(notifying.length > 0)
	for (const change of notifying) {
		assert.ok(Object.hasOwn(messages, change.to), `messages/${change.to}.ts`)
	}
})
