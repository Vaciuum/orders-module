import type { PaymentAction } from "./PaymentAction.ts"
import { successfulCharge } from "./successfulCharge.ts"

/** A full refund: paid → refunded, by whichever provider took the money. Money given back for an order
 * that expired first goes the same way, without changing its status. */
export const refund: PaymentAction = {
	kind: "refund",
	from: "paid",
	to: "refunded",
	providerFor: async (db, orderId) =>
		(await successfulCharge(db, orderId)).provider,
	async call(provider, order, { idempotencyKey }, db) {
		const { providerReference } = await successfulCharge(db, order.id)
		return provider.refund({
			amountMinor: order.totalMinor,
			currency: order.currency,
			reference: providerReference,
			idempotencyKey,
		})
	},
}
