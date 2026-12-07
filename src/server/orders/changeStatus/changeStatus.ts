import type { Database } from "../../db/Database.ts"
import type { PaymentStatus } from "../../db/schema/database.ts"
import { notifications } from "../../notifications.ts"
import { recordEvent } from "./recordEvent.ts"
import { ruleFor } from "./ruleFor.ts"

/** The only way a status changes: move it → run its effects → record history → queue notifications. */
export async function changeStatus(
	db: Database,
	orderId: string,
	from: PaymentStatus,
	to: PaymentStatus,
) {
	const rule = ruleFor(from, to)
	const moved = await db
		.updateTable("orders")
		.set({ paymentStatus: to })
		.where("id", "=", orderId)
		.where("paymentStatus", "=", from)
		.executeTakeFirst()
	if (moved.numUpdatedRows === 0n) return
	for (const effect of rule.effects) await effect(db, orderId)
	const eventId = await recordEvent(db, orderId, from, to)
	await notifications.queueNotifications(db, orderId, eventId, rule.notify)
}
