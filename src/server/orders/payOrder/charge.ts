import type { z } from "zod"
import { getByName } from "#lib/getByName/getByName.ts"
import { readEnv } from "#lib/readEnv/readEnv.ts"
import type { payInput } from "#shared/schemas/payInput.ts"
import { paymentProviders } from "../../providers/payment.ts"
import type { Settlement } from "../common/settle/Settlement.ts"

/** New payments go to the provider named by the environment; a wrong name stops startup. */
const provider = readEnv("PAYMENT_PROVIDER")
const charging = getByName(paymentProviders, provider)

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
