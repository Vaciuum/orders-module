import type { Database } from "../../../db/Database.ts"

/** One unsent notification per channel, in the same commit as the change that caused it. */
export async function queueNotifications(
	db: Database,
	orderId: string,
	eventId: number,
	channels: string[],
) {
	if (channels.length === 0) return
	const { email } = await db
		.selectFrom("orders")
		.innerJoin("customers", "customers.id", "orders.customerId")
		.select("customers.email")
		.where("orders.id", "=", orderId)
		.executeTakeFirstOrThrow()
	await db
		.insertInto("notifications")
		.values(channels.map((channel) => ({ eventId, channel, recipient: email })))
		.execute()
}
