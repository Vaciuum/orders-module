/** One row of a customer's order list. Moments are ISO 8601 UTC strings. */
export type OrderSummary = {
	id: string
	createdAt: string
	currency: string
	totalMinor: number
	orderStatus: string
	paymentStatus: string
}
