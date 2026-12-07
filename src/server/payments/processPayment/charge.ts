import { readEnv } from "#lib/readEnv/readEnv.ts"
import type { PaymentAction } from "./PaymentAction.ts"

/** New payments go to the provider named by the environment. */
const chargingProvider = readEnv("PAYMENT_PROVIDER")

/** A charge: unpaid → paid. Its payment method is kept on the attempt, so a retry can re-send it. */
export const charge: PaymentAction = {
	kind: "charge",
	from: "unpaid",
	to: "paid",
	providerFor: async () => chargingProvider,
	call(provider, order, { paymentMethod, idempotencyKey }) {
		if (paymentMethod === null)
			throw new Error("a charge needs a payment method")
		return provider.charge({
			amountMinor: order.totalMinor,
			currency: order.currency,
			paymentMethod,
			idempotencyKey,
		})
	},
}
