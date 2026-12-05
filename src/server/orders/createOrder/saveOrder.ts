import type { Quote } from "@orders/shared/views/Quote.ts"
import { sql } from "kysely"
import type { Database } from "../../db/Database.ts"
import { policy } from "../../policy.ts"

/** Stores the order as quoted: its own copy of prices, VAT and totals, and a fixed deadline. */
export async function saveOrder(
	db: Database,
	customerId: string,
	quote: Quote,
	idempotencyKey: string,
) {
	const { lines, ...totals } = quote
	const expiresAt = sql<Date>`now() + ${policy.orderExpiryMs} * interval '1 millisecond'`
	const { id } = await db
		.insertInto("orders")
		.values({ ...totals, customerId, idempotencyKey, expiresAt })
		.returning("id")
		.executeTakeFirstOrThrow()
	await db
		.insertInto("orderLines")
		.values(lines.map((line) => ({ ...line, orderId: id })))
		.execute()
	return id
}
