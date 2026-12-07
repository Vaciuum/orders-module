import { sql } from "kysely"
import type { Database } from "../../db/Database.ts"

type Due = { eventId: number; channel: string }

/** Records the delivery. The attempt was already counted by the lease that claimed it. */
export const markSent = (db: Database, { eventId, channel }: Due) =>
	db
		.updateTable("notifications")
		.set({ sentAt: sql<Date>`now()` })
		.where("eventId", "=", eventId)
		.where("channel", "=", channel)
		.where("sentAt", "is", null)
		.execute()
