import { sql } from "kysely"
import type { Database } from "../../db/Database.ts"
import type { Sender } from "../../providers/notifications/contract.ts"

type Due = { eventId: number; channel: string }
type Answer = Awaited<ReturnType<Sender["send"]>>

const changes = {
	accepted: { sentAt: sql<Date>`now()` },
	refused: { delivery: "bounced", deliveryReportedAt: sql<Date>`now()` },
} as const

/** Records the service's answer: accepted is sent; refused for good is bounced, so it is never tried again.
 * The attempt was already counted by the lease that claimed it. */
export const recordAnswer = (
	db: Database,
	{ eventId, channel }: Due,
	answer: Answer,
) =>
	db
		.updateTable("notifications")
		.set(changes[answer])
		.where("eventId", "=", eventId)
		.where("channel", "=", channel)
		.where("sentAt", "is", null)
		.execute()
