import assert from "node:assert/strict"
import type { AddressInfo } from "node:net"
import { after, before, test } from "node:test"
import { httpRemote } from "@e280/renraku"
import type { OrdersApi } from "@orders/shared/api.ts"
import { app } from "../app.ts"
import { given } from "../testing/given.ts"
import { useTestDatabase } from "../testing/useTestDatabase.ts"

useTestDatabase()
const server = app.listen(0)
const base = () => `http://localhost:${(server.address() as AddressInfo).port}`
const remote = () =>
	httpRemote<OrdersApi>(`${base()}/rpc`, { timeout: Infinity })
const rest = (path: string, body?: object) =>
	fetch(
		`${base()}/api${path}`,
		body && {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify(body),
		},
	)

before(() => new Promise((ready) => server.once("listening", ready)))
after(() => server.close())

test("REST and RPC answer the same operation with the same JSON", async () => {
	await given.customer()
	await given.product()
	const order = await given.order()
	const overRest = await (await rest(`/orders/${order.id}`)).json()
	assert.deepEqual(overRest, await remote().getOrder({ orderId: order.id }))
	const products = await (await rest("/products?email=anna@example.com")).json()
	assert.deepEqual(
		products,
		await remote().listProducts({ email: "anna@example.com" }),
	)
})

for (const quantity of [-1, 1.5, 2 ** 31]) {
	test(`quantity ${quantity}: 400 over REST, a readable reason over RPC`, async () => {
		const input = {
			email: "anna@example.com",
			items: [{ productId: "prd_chair", quantity }],
		}
		const response = await rest("/quote", input)
		assert.equal(response.status, 400)
		assert.match((await response.json()).error, /items\[0\]\.quantity/)
		await assert.rejects(remote().quoteOrder(input), /items\[0\]\.quantity/)
	})
}

test("the order in the path wins over one in the body", async () => {
	await given.customer()
	await given.product()
	const order = await given.order()
	const body = {
		orderId: "00000000-0000-4000-8000-000000000000",
		paymentMethod: "4242",
		idempotencyKey: crypto.randomUUID(),
	}
	assert.equal(
		(await (await rest(`/orders/${order.id}/payments`, body)).json()).id,
		order.id,
	)
})

test("a refusal: 409 over REST, its message over RPC", async () => {
	const response = await rest("/orders?email=nobody@example.com")
	assert.equal(response.status, 409)
	assert.match((await response.json()).error, /no customer/)
	await assert.rejects(
		remote().listOrders({ email: "nobody@example.com" }),
		/no customer/,
	)
})
