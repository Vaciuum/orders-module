import { sql } from "kysely"
import type { Database } from "../../db/Database.ts"
import { policy } from "../../policy.ts"

type Due = { eventId: number; channel: string; attempts: number }

/** Counts the failed attempt and backs off: the wait doubles each time. */
export const scheduleRetry = (db: Database, due: Due, error: unknown) => {
	const waitMs = policy.notificationFirstRetryMs * 2 ** due.attempts
	return db
		.updateTable("notifications")
		.set({
			attempts: due.attempts + 1,
			nextAttemptAt: sql<Date>`now() + ${waitMs} * interval '1 millisecond'`,
			lastError: error instanceof Error ? error.message : String(error),
		})
		.where("eventId", "=", due.eventId)
		.where("channel", "=", due.channel)
		.execute()
}
