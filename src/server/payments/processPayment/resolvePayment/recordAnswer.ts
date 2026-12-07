import type { Database } from "../../../db/Database.ts"
import type { PaymentProvider } from "../../../providers/payments/contract.ts"

type Answer = Awaited<ReturnType<PaymentProvider["charge"]>>

/** Writes the provider's answer onto the attempt, only while it is still pending: a second answer for it changes nothing. */
export async function recordAnswer(
	db: Database,
	paymentId: string,
	answer: Answer,
) {
	const recorded = await db
		.updateTable("payments")
		.set({ outcome: answer.outcome, providerReference: answer.reference })
		.where("id", "=", paymentId)
		.where("outcome", "=", "pending")
		.executeTakeFirst()
	return recorded.numUpdatedRows > 0n
}
