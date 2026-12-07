import { z } from "zod"
import type { PaymentProvider } from "../contract.ts"

/** Test-mode cards, as real providers have, by their last four digits. Any other card is declined. */
const outcomeByEnding: Record<string, "succeeded" | "pending"> = {
	"4242": "succeeded",
	"3155": "pending",
}

const webhook = z.object({
	reference: z.string().min(1),
	outcome: z.enum(["succeeded", "failed"]),
})

/** 4242 is approved, 3155 waits for the bank (resolved by its webhook), anything else is declined. Its webhooks aren't signed. */
export const simulatedCard: PaymentProvider = {
	async charge({ paymentMethod, idempotencyKey }) {
		const ending = paymentMethod.replaceAll(" ", "").slice(-4)
		const outcome = outcomeByEnding[ending] ?? "failed"
		const reference =
			outcome === "failed" ? null : `sim_charge_${idempotencyKey}`
		return { outcome, reference }
	},
	async refund({ idempotencyKey }) {
		return { outcome: "succeeded", reference: `sim_refund_${idempotencyKey}` }
	},
	parseWebhook: ({ body }) => webhook.safeParse(body).data,
}
