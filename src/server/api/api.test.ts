import assert from "node:assert/strict"
import { test } from "node:test"
import { policy } from "#shared/policy.ts"
import { given } from "../testing/given.ts"
import { useDoors } from "../testing/useDoors.ts"
import { useTestDatabase } from "../testing/useTestDatabase.ts"

useTestDatabase()
const { rest, remote } = useDoors()

const sameOverBoth = async (path: string, overRpc: Promise<unknown>) =>
	assert.deepEqual(await overRpc, {
		ok: true,
		value: await (await rest(path)).json(),
	})

test("REST and RPC answer the same operation with the same JSON", async () => {
	await given.customer()
	await given.product()
	const order = await given.order()
	const email = "anna@example.com"
	await sameOverBoth(
		`/orders/${order.id}`,
		remote().getOrder({ orderId: order.id }),
	)
	await sameOverBoth(
		`/products?email=${email}`,
		remote().listProducts({ email }),
	)
})

for (const quantity of [-1, 1.5, policy.maxQuantityPerLine + 1]) {
	test(`quantity ${quantity}: 400 over REST, the same code over RPC`, async () => {
		const input = {
			email: "anna@example.com",
			items: [{ productId: "prd_chair", quantity }],
		}
		const error = { code: "INVALID_INPUT", fields: ["items.0.quantity"] }
		const response = await rest("/quote", input)
		assert.equal(response.status, 400)
		assert.deepEqual(await response.json(), error)
		assert.deepEqual(await remote().quoteOrder(input), { ok: false, error })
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

test("the most one line may hold is accepted", async () => {
	await given.customer()
	await given.product({ allowSellingWhenOutOfStock: true })
	const items = [
		{ productId: "prd_chair", quantity: policy.maxQuantityPerLine },
	]
	const response = await rest("/quote", { email: "anna@example.com", items })
	assert.equal(response.status, 200)
})
