import assert from "node:assert/strict"
import { test } from "node:test"
import { z } from "zod"
import { Refusal } from "../orders/common/Refusal.ts"
import { answer } from "./answer.ts"

test("a step that succeeds answers with its value", async () => {
	assert.deepEqual(await answer(async () => 42), { ok: true, value: 42 })
})

test("a refusal answers with its code and details", async () => {
	const refusal = new Refusal({ code: "SOLD_OUT", product: "Lamp" })
	assert.deepEqual(await answer(() => Promise.reject(refusal)), {
		ok: false,
		error: { code: "SOLD_OUT", product: "Lamp" },
	})
})

test("bad input answers with the paths of the fields at fault, not prose", async () => {
	const schema = z.object({ items: z.array(z.object({ quantity: z.int() })) })
	const parse = async () => schema.parse({ items: [{ quantity: 1.5 }] })
	assert.deepEqual(await answer(parse), {
		ok: false,
		error: { code: "INVALID_INPUT", fields: ["items.0.quantity"] },
	})
})

test("anything else is logged once and answered with no detail", async (t) => {
	const log = t.mock.method(console, "error", () => {})
	const crash = new Error("connection refused at 10.0.0.7")
	assert.deepEqual(await answer(() => Promise.reject(crash)), {
		ok: false,
		error: { code: "UNEXPECTED" },
	})
	assert.equal(log.mock.callCount(), 1)
	assert.equal(log.mock.calls[0]?.arguments[0], crash)
})
