import type { quoteInput } from "@orders/shared/schemas/quoteInput.ts"
import type { Quote } from "@orders/shared/views/Quote.ts"
import type { z } from "zod"
import type { Database } from "../db/Database.ts"
import type { customerByEmail } from "../db/functions/customerByEmail.ts"
import { applyCoupon } from "./priceOrder/applyCoupon.ts"
import { calculateTotals } from "./priceOrder/calculateTotals.ts"
import { priceItems } from "./priceOrder/priceItems.ts"

type Customer = Awaited<ReturnType<typeof customerByEmail>>

/** Price the items in the customer's currency → apply their coupon → add VAT and total. */
export async function priceOrder(
	db: Database,
	customer: Customer,
	request: z.output<typeof quoteInput>,
): Promise<Quote> {
	const lines = await priceItems(db, customer.orderCurrency, request.items)
	const coupon = await applyCoupon(db, customer.id, request.couponCode, lines)
	return calculateTotals(customer, lines, coupon)
}
