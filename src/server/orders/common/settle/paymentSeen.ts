import type { Database } from "../../../db/Database.ts"

/** Whether this key already reached the provider for this order. */
export async function paymentSeen(
	db: Database,
	orderId: string,
	idempotencyKey: string,
) {
	const seen = await db
		.selectFrom("payments")
		.select("id")
		.where("orderId", "=", orderId)
		.where("idempotencyKey", "=", idempotencyKey)
		.executeTakeFirst()
	return seen !== undefined
}
