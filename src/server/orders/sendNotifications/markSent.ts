import { sql } from "kysely"
import type { Database } from "../../db/Database.ts"

type Due = { eventId: number; channel: string }

/** Records the delivery. */
export const markSent = (db: Database, { eventId, channel }: Due) =>
	db
		.updateTable("notifications")
		.set({ sentAt: sql<Date>`now()` })
		.set("attempts", (eb) => eb("attempts", "+", 1))
		.where("eventId", "=", eventId)
		.where("channel", "=", channel)
		.execute()
