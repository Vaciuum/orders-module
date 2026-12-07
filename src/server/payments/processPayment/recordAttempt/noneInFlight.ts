import type { Database } from "../../../db/Database.ts"
import type { PaymentKind } from "../../../db/schema/database.ts"
import { Refusal } from "../../../orders/Refusal.ts"

/** Refuses a second call of this kind while one is still waiting for its answer. */
export async function noneInFlight(
	db: Database,
	orderId: string,
	kind: PaymentKind,
) {
	const inFlight = await db
		.selectFrom("payments")
		.select("id")
		.where("orderId", "=", orderId)
		.where("kind", "=", kind)
		.where("outcome", "=", "pending")
		.executeTakeFirst()
	if (inFlight) throw new Refusal({ code: "PAYMENT_IN_PROGRESS" })
}
