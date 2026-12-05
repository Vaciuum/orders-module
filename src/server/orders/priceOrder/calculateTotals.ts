import { percentOf } from "@orders/lib/percentOf.ts"
import type { Quote } from "@orders/shared/views/Quote.ts"
import { subtotalOf } from "./subtotalOf.ts"
import { vatRateFor } from "./vatRateFor.ts"

type Customer = { orderCurrency: string; deliveryCountry: string; now: Date }
type Line = Quote["lines"][number]
type Coupon = Pick<Quote, "couponCode" | "discountBps" | "discountMinor">

/** subtotal → minus discount → VAT on what is left (two roundings, half up) → total. */
export function calculateTotals(
	customer: Customer,
	lines: Line[],
	coupon: Coupon,
): Quote {
	const subtotalMinor = subtotalOf(lines)
	const vatRateBps = vatRateFor(customer.deliveryCountry, customer.now)
	const vatMinor = percentOf(subtotalMinor - coupon.discountMinor, vatRateBps)
	return {
		currency: customer.orderCurrency,
		deliveryCountry: customer.deliveryCountry,
		lines: lines.map(
			({ productId, productName, unitPriceMinor, quantity }) => ({
				productId,
				productName,
				unitPriceMinor,
				quantity,
			}),
		),
		...coupon,
		vatRateBps,
		subtotalMinor,
		vatMinor,
		totalMinor: subtotalMinor - coupon.discountMinor + vatMinor,
	}
}
