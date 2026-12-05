import { named } from "@orders/lib/named.ts"
import type { refundInput } from "@orders/shared/schemas/refundInput.ts"
import type { z } from "zod"
import { paymentProviders } from "../../providers/payment.ts"
import type { Settlement } from "../settle/Settlement.ts"
import { successfulCharge } from "./successfulCharge.ts"

/** A full refund goes back to whichever provider took the money. */
export const refund: Settlement<z.output<typeof refundInput>> = {
	kind: "refund",
	from: "paid",
	to: "refunded",
	async callProvider(db, order, { idempotencyKey }) {
		const { provider, providerReference: reference } = await successfulCharge(
			db,
			order.id,
		)
		const request = {
			amountMinor: order.totalMinor,
			currency: order.currency,
			reference,
			idempotencyKey,
		}
		return {
			provider,
			...(await named(paymentProviders, provider).refund(request)),
		}
	},
}
