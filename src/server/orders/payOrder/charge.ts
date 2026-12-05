import { named } from "@orders/lib/named.ts"
import { requiredEnv } from "@orders/lib/requiredEnv.ts"
import type { payInput } from "@orders/shared/schemas/payInput.ts"
import type { z } from "zod"
import { paymentProviders } from "../../providers/payment.ts"
import type { Settlement } from "../settle/Settlement.ts"

/** New payments go to the provider named by the environment; a wrong name stops startup. */
const provider = requiredEnv("PAYMENT_PROVIDER")
const charging = named(paymentProviders, provider)

export const charge: Settlement<z.output<typeof payInput>> = {
	kind: "charge",
	from: "unpaid",
	to: "paid",
	async callProvider(_db, order, { paymentMethod, idempotencyKey }) {
		const request = {
			amountMinor: order.totalMinor,
			currency: order.currency,
			paymentMethod,
			idempotencyKey,
		}
		return { provider, ...(await charging.charge(request)) }
	},
}
