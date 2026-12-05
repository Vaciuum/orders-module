import type { PaymentProvider } from "../PaymentProvider.ts"

const approvedCardEnding = "4242"

/** Test-mode cards, as real providers have: a card ending 4242 is approved, any other is declined. */
export const simulatedCard: PaymentProvider = {
	async charge({ paymentMethod, idempotencyKey }) {
		const approved = paymentMethod
			.replaceAll(" ", "")
			.endsWith(approvedCardEnding)
		if (!approved) return { outcome: "failed", reference: null }
		return { outcome: "succeeded", reference: `sim_charge_${idempotencyKey}` }
	},
	async refund({ idempotencyKey }) {
		return { outcome: "succeeded", reference: `sim_refund_${idempotencyKey}` }
	},
}
