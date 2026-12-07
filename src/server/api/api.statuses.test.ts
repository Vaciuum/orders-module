import assert from "node:assert/strict"
import { test } from "node:test"
import { given } from "../testing/given.ts"
import { useDoors } from "../testing/useDoors.ts"
import { useTestDatabase } from "../testing/useTestDatabase.ts"

useTestDatabase()
const { rest, remote } = useDoors()

test("a refused request: 422 over REST, the same code and details over RPC", async () => {
	const error = { code: "UNKNOWN_EMAIL", email: "nobody@example.com" }
	const response = await rest("/orders?email=nobody@example.com")
	assert.equal(response.status, 422)
	assert.deepEqual(await response.json(), error)
	assert.deepEqual(await remote().listOrders({ email: "nobody@example.com" }), {
		ok: false,
		error,
	})
})

test("an order in the URL that doesn't exist: 404", async () => {
	const response = await rest(`/orders/${crypto.randomUUID()}`)
	assert.equal(response.status, 404)
})

test("a request the order's current state blocks: 409", async () => {
	await given.customer()
	await given.product()
	const order = await given.order()
	await rest(`/orders/${order.id}/cancel`, {})
	const pay = { paymentMethod: "4242", idempotencyKey: crypto.randomUUID() }
	const response = await rest(`/orders/${order.id}/payments`, pay)
	assert.equal(response.status, 409)
	assert.equal((await response.json()).code, "WRONG_STATUS")
})

test("a body that isn't JSON: 400, the client's input, not a server error", async () => {
	const response = await rest("/quote", "{not json")
	assert.equal(response.status, 400)
	assert.deepEqual(await response.json(), {
		code: "INVALID_INPUT",
		fields: ["body"],
	})
})
