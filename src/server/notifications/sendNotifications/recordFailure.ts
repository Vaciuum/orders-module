import type { Database } from "../../db/Database.ts"

type Due = { eventId: number; channel: string }

/** Keeps why the send failed. Its next try is already scheduled: the lease that claimed it pushed it back. */
export const recordFailure = (db: Database, due: Due, error: unknown) =>
	db
		.updateTable("notifications")
		.set({ lastError: error instanceof Error ? error.message : String(error) })
		.where("eventId", "=", due.eventId)
		.where("channel", "=", due.channel)
		.execute()
