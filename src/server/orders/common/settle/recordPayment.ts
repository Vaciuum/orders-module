import type { Database } from "../../../db/Database.ts"
import type { Settlement } from "./Settlement.ts"

type Call = Awaited<ReturnType<Settlement<unknown>["callProvider"]>>

/** One row per provider call, failed ones included. */
export async function recordPayment(
	db: Database,
	orderId: string,
	kind: "charge" | "refund",
	call: Call,
	idempotencyKey: string,
) {
	await db
		.insertInto("payments")
		.values({
			orderId,
			kind,
			idempotencyKey,
			outcome: call.outcome,
			provider: call.provider,
			providerReference: call.reference,
		})
		.execute()
}
