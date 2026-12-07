import { sql } from "kysely"
import { fingerprint } from "#lib/fingerprint/fingerprint.ts"
import type { Quote } from "#shared/views/Quote.ts"
import type { Database } from "../../db/Database.ts"
import { policy } from "../../policy.ts"

/** Stores the order as quoted: its own copy of prices, VAT and totals, a fixed deadline, and what its key was used for. */
export async function saveOrder(
	db: Database,
	customerId: string,
	quote: Quote,
	request: { idempotencyKey: string },
) {
	const { lines, ...totals } = quote
	const expiresAt = sql<Date>`now() + ${policy.orderExpiryMs} * interval '1 millisecond'`
	const { id } = await db
		.insertInto("orders")
		.values({
			...totals,
			customerId,
			idempotencyKey: request.idempotencyKey,
			requestFingerprint: fingerprint(request),
			expiresAt,
		})
		.returning("id")
		.executeTakeFirstOrThrow()
	await db
		.insertInto("orderLines")
		.values(lines.map((line) => ({ ...line, orderId: id })))
		.execute()
	return id
}
