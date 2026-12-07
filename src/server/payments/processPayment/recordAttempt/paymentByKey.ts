import type { Database } from "../../../db/Database.ts"

/** The attempt this key already made for this order, if any: a repeat replays it instead of calling again. */
export const paymentByKey = (
	db: Database,
	orderId: string,
	idempotencyKey: string,
) =>
	db
		.selectFrom("payments")
		.selectAll()
		.where("orderId", "=", orderId)
		.where("idempotencyKey", "=", idempotencyKey)
		.executeTakeFirst()
