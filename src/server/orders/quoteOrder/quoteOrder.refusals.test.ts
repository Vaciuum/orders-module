import assert from "node:assert/strict"
import { test } from "node:test"
import type { ApiError } from "#shared/answer/ApiError.ts"
import { orders } from "../../orders.ts"
import { given } from "../../testing/given.ts"
import { refused } from "../../testing/refused.ts"
import { useTestDatabase } from "../../testing/useTestDatabase.ts"

useTestDatabase()
const items = [{ productId: "prd_chair", quantity: 1 }]
const quote = (couponCode?: string, email = "anna@example.com") =>
	orders.quoteOrder({ email, items, couponCode })

test("refuses an email that belongs to no customer", async () => {
	await given.product()
	await assert.rejects(
		quote(undefined, "nobody@example.com"),
		refused({ code: "UNKNOWN_EMAIL", email: "nobody@example.com" }),
	)
})

test("refuses a product not sold in the customer's currency", async () => {
	await given.customer({ orderCurrency: "EUR", deliveryCountry: "IE" })
	await given.product({ priceList: { gbpMinor: 10_000 } })
	await assert.rejects(
		quote(),
		refused({
			code: "NOT_SOLD_IN_CURRENCY",
			productId: "prd_chair",
			currency: "EUR",
		}),
	)
})

test("refuses a product that doesn't exist", async () => {
	await given.customer()
	const items = [{ productId: "prd_nope", quantity: 1 }]
	await assert.rejects(
		orders.quoteOrder({ email: "anna@example.com", items }),
		refused({ code: "UNKNOWN_PRODUCT", productId: "prd_nope" }),
	)
})

test("refuses a country we have no VAT rate for", async () => {
	await given.customer({ deliveryCountry: "FR" })
	await given.product()
	await assert.rejects(
		quote(),
		refused({ code: "NOT_DELIVERED", country: "FR" }),
	)
})

const coupon = (code: string, expired: boolean, category: string | null) => ({
	code,
	expired,
	discountPercentage: 10,
	category,
})

test("refuses expired, unknown and non-matching coupons", async () => {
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
	const expected: Extract<ApiError, { coupon: string }>[] = [
		{ code: "COUPON_EXPIRED", coupon: "OLD" },
		{ code: "COUPON_NOT_YOURS", coupon: "BEN" },
		{ code: "COUPON_WRONG_CATEGORY", coupon: "TECH", category: "electronics" },
	]
	for (const error of expected)
		await assert.rejects(quote(error.coupon), refused(error))
})
