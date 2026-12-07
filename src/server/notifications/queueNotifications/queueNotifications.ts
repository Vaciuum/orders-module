import type { Database } from "../../db/Database.ts"
import { senders } from "../../providers/notifications/installed.ts"
import { recipientsFor } from "./recipientsFor.ts"

/** One unsent notification per channel that can reach this customer, in the same commit as the change that caused it. */
export async function queueNotifications(
	db: Database,
	orderId: string,
	eventId: number,
	channels: string[],
) {
	if (channels.length === 0) return
	const customer = await db
		.selectFrom("orders")
		.innerJoin("customers", "customers.id", "orders.customerId")
		.selectAll("customers")
		.where("orders.id", "=", orderId)
		.executeTakeFirstOrThrow()
	const rows = recipientsFor(customer, channels, senders)
	if (rows.length === 0) return
	await db
		.insertInto("notifications")
		.values(rows.map((row) => ({ eventId, ...row })))
		.execute()
}
