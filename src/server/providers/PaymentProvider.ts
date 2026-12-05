type Result = Promise<{
	outcome: "succeeded" | "failed"
	reference: string | null
}>
type Money = { amountMinor: number; currency: string; idempotencyKey: string }

/** All the core knows about taking money: a provider can charge and refund. */
export type PaymentProvider = {
	charge(request: Money & { paymentMethod: string }): Result
	refund(request: Money & { reference: string }): Result
}
