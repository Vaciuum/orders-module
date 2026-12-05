import type { Database } from "../../db/Database.ts"

/** The order this customer already created with this key, if any. */
export async function replayIfSeen(
	db: Database,
	customerId: string,
	idempotencyKey: string,
) {
	const seen = await db
		.selectFrom("orders")
		.select("id")
		.where("customerId", "=", customerId)
		.where("idempotencyKey", "=", idempotencyKey)
		.executeTakeFirst()
	return seen?.id
}
