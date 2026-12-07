import type { Database } from "../../../db/Database.ts"
import type { PaymentStatus } from "../../../db/schema/database.ts"

/** Appends the change to the order's history and returns the history row's id. */
export async function recordEvent(
	db: Database,
	orderId: string,
	fromStatus: PaymentStatus,
	toStatus: PaymentStatus,
) {
	const { id } = await db
		.insertInto("orderEvents")
		.values({ orderId, fromStatus, toStatus })
		.returning("id")
		.executeTakeFirstOrThrow()
	return id
}
