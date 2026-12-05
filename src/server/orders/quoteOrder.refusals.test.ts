import assert from "node:assert/strict"
import { test } from "node:test"
import { orders } from "../orders.ts"
import { Refusal } from "../Refusal.ts"
import { given } from "../testing/given.ts"
import { useTestDatabase } from "../testing/useTestDatabase.ts"

useTestDatabase()
const items = [{ productId: "prd_chair", quantity: 1 }]
const quote = (couponCode?: string, email = "anna@example.com") =>
	orders.quoteOrder({ email, items, couponCode })
const refused = (pattern: RegExp) => (error: unknown) =>
	error instanceof Refusal && pattern.test(error.message)

test("refuses an email that belongs to no customer", async () => {
	await given.product()
	await assert.rejects(
		quote(undefined, "nobody@example.com"),
		refused(/no customer/i),
	)
})

test("refuses a product not sold in the customer's currency", async () => {
	await given.customer({ orderCurrency: "EUR", deliveryCountry: "IE" })
	await given.product({ priceList: { gbpMinor: 10_000 } })
	await assert.rejects(quote(), refused(/not sold in EUR/))
})

test("refuses a country we have no VAT rate for", async () => {
	await given.customer({ deliveryCountry: "FR" })
	await given.product()
	await assert.rejects(quote(), refused(/don't deliver to FR/))
})

test("refuses expired, unknown and non-matching coupons", async () => {
	const coupon = (code: string, expired: boolean, category: string | null) => ({
		code,
		expired,
		discountPercentage: 10,
		category,
	})
	const coupons = [
		coupon("OLD", true, null),
		coupon("TECH", false, "electronics"),
	]
	await given.customer({ discountCoupons: coupons })
	await given.customer({
		id: "cus_ben",
		email: "ben@example.com",
		discountCoupons: [coupon("BEN", false, null)],
	})
	await given.product()
	await assert.rejects(quote("OLD"), refused(/expired/))
	await assert.rejects(quote("BEN"), refused(/not one of yours/))
	await assert.rejects(quote("TECH"), refused(/only applies to electronics/))
})
