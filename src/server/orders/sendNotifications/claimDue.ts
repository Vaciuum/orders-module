import { sql } from "kysely"
import type { Database } from "../../db/Database.ts"
import { policy } from "../../policy.ts"

/** The next unsent notification that is due, held for this commit; other workers skip it. */
export const claimDue = (db: Database) =>
	db
		.selectFrom("notifications")
		.innerJoin("orderEvents", "orderEvents.id", "notifications.eventId")
		.select([
			"eventId",
			"channel",
			"recipient",
			"attempts",
			"orderId",
			"toStatus",
		])
		.where("sentAt", "is", null)
		.where("attempts", "<", policy.notificationMaxAttempts)
		.where("nextAttemptAt", "<=", sql<Date>`now()`)
		.orderBy("nextAttemptAt")
		.limit(1)
		.forUpdate("notifications")
		.skipLocked()
		.executeTakeFirst()
