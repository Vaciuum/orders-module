import assert from "node:assert/strict"
import { test } from "node:test"
import { orders } from "../../orders.ts"
import { given } from "../../testing/given.ts"
import { useTestDatabase } from "../../testing/useTestDatabase.ts"

useTestDatabase()
const email = "anna@example.com"

test("prices items in the customer's currency, with VAT of their delivery country", async () => {
	await given.customer({ deliveryCountry: "IE", orderCurrency: "EUR" })
	await given.product()
	const quote = await orders.quoteOrder({
		email,
		items: [{ productId: "prd_chair", quantity: 2 }],
	})
	assert.equal(quote.currency, "EUR")
	assert.equal(quote.subtotalMinor, 24_000)
	assert.equal(quote.vatRateBps, 2_300)
	assert.equal(quote.vatMinor, 5_520)
	assert.equal(quote.totalMinor, 29_520)
})

test("charges VAT on the discounted amount", async () => {
	const coupon = {
		code: "TEN",
		expired: false,
		discountPercentage: 10,
		category: null,
	}
	await given.customer({ discountCoupons: [coupon] })
	await given.product()
	const items = [{ productId: "prd_chair", quantity: 2 }]
	const quote = await orders.quoteOrder({ email, items, couponCode: "TEN" })
	assert.equal(quote.discountMinor, 2_000)
	assert.equal(quote.vatMinor, 3_600)
	assert.equal(quote.totalMinor, 21_600)
})

test("a category coupon discounts only that category", async () => {
	const coupon = {
		code: "SOFA",
		expired: false,
		discountPercentage: 15,
		category: "furniture",
	}
	await given.customer({ discountCoupons: [coupon] })
	await given.product()
	await given.product({
		id: "prd_lamp",
		category: "electronics",
		priceList: { gbpMinor: 3_000 },
	})
	const items = [
		{ productId: "prd_chair", quantity: 1 },
		{ productId: "prd_lamp", quantity: 1 },
	]
	const quote = await orders.quoteOrder({ email, items, couponCode: "SOFA" })
	assert.equal(quote.discountMinor, 1_500)
	assert.equal(quote.vatMinor, 2_300)
	assert.equal(quote.totalMinor, 13_800)
})

test("rounds VAT half up to the cent", async () => {
	await given.customer({ deliveryCountry: "IE", orderCurrency: "EUR" })
	await given.product({ priceList: { eurMinor: 2_350 } })
	const quote = await orders.quoteOrder({
		email,
		items: [{ productId: "prd_chair", quantity: 1 }],
	})
	assert.equal(quote.vatMinor, 541)
})
