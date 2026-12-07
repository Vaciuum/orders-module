import { readEnv } from "#lib/readEnv/readEnv.ts"
import type { PaymentProvider } from "../providers/payments/contract.ts"

type Kind = "charge" | "refund"
type Behaviour = "succeeded" | "failed" | "pending" | "unreachable"
type Options = { refund?: Behaviour; duringCharge?: () => Promise<unknown> }

const calls: { kind: Kind; idempotencyKey: string }[] = []
const chargingProvider = readEnv("PAYMENT_PROVIDER")

const respond = (kind: Kind, behaviour: Behaviour, idempotencyKey: string) => {
	calls.push({ kind, idempotencyKey })
	if (behaviour === "unreachable") throw new Error("provider unreachable")
	const reference =
		behaviour === "failed" ? null : `test_${kind}_${idempotencyKey}`
	return { outcome: behaviour, reference }
}

/** Payment providers a test controls, under the name new charges go to. `duringCharge` runs while the provider is being called. */
export const cashier = {
	calls,
	empty: () => void calls.splice(0),
	providers(
		charge: Behaviour,
		{ refund = "succeeded", duringCharge }: Options = {},
	): Record<string, PaymentProvider> {
		const provider: PaymentProvider = {
			async charge({ idempotencyKey }) {
				await duringCharge?.()
				return respond("charge", charge, idempotencyKey)
			},
			refund: async ({ idempotencyKey }) =>
				respond("refund", refund, idempotencyKey),
			parseWebhook: () => undefined,
		}
		return { [chargingProvider]: provider }
	},
}
