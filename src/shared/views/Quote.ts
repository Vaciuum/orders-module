/** What an order would cost: prices exclude VAT, totals are in minor units. */
export type Quote = {
	currency: string
	deliveryCountry: string
	lines: {
		productId: string
		productName: string
		unitPriceMinor: number
		quantity: number
	}[]
	couponCode: string | null
	discountBps: number | null
	vatRateBps: number
	subtotalMinor: number
	discountMinor: number
	vatMinor: number
	totalMinor: number
}
