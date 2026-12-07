import type { Webhook } from "../Webhook.ts"

type Answer = Promise<{
	outcome: "succeeded" | "failed" | "pending"
	reference: string | null
}>
type Money = { amountMinor: number; currency: string; idempotencyKey: string }
type FinalAnswer = { reference: string; outcome: "succeeded" | "failed" }

/** All the core knows about taking money. A call may answer `pending`; its final answer comes later,
 * by re-sending it with the same key or by webhook. `paymentMethod` is a token from the provider's own
 * checkout, never card digits. */
export type PaymentProvider = {
	charge(request: Money & { paymentMethod: string }): Answer
	refund(request: Money & { reference: string }): Answer
	/** A webhook this provider sent, read as the final answer for one of its references; `undefined` if it isn't one.
	 * A real provider verifies its signature in `headers`. */
	parseWebhook(request: Webhook): FinalAnswer | undefined
}
