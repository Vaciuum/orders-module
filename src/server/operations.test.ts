import assert from "node:assert/strict"
import { test } from "node:test"
import { operations } from "./operations.ts"
import { given } from "./testing/given.ts"
import { useTestDatabase } from "./testing/useTestDatabase.ts"

useTestDatabase()
const email = "anna@example.com"

test("lists only products priced in the customer's currency, at that price", async () => {
	await given.customer({ orderCurrency: "EUR", deliveryCountry: "IE" })
	await given.product()
	await given.product({ id: "prd_pounds_only", priceList: { gbpMinor: 500 } })
	const products = await operations.listProducts.call({ email })
	assert.deepEqual(
		products.map((p) => [p.id, p.currency, p.priceMinor]),
		[["prd_chair", "EUR", 12_000]],
	)
})

test("tells a customer we don't deliver to before they shop", async () => {
	await given.customer({ deliveryCountry: "FR" })
	await assert.rejects(
		operations.listProducts.call({ email }),
		/don't deliver to FR/,
	)
})

test("lists the customer's own orders, newest first, with statuses as of now", async () => {
	await given.customer()
	await given.customer({ id: "cus_ben", email: "ben@example.com" })
	await given.product()
	const first = await given.order()
	const second = await given.order()
	await given.order({ email: "ben@example.com" })
	await given.pastDeadline(first.id)
	const list = await operations.listOrders.call({ email })
	assert.deepEqual(
		list.map((o) => [o.id, o.paymentStatus, o.orderStatus]),
		[
			[second.id, "unpaid", "pending"],
			[first.id, "expired", "abandoned"],
		],
	)
})
