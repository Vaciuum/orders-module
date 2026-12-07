import { sql } from "kysely"
import { db } from "../../db/connection.ts"
import type { Sender } from "../../providers/notifications/contract.ts"

type Report = NonNullable<ReturnType<Sender["parseWebhook"]>>

const emailOf = (channel: string, dedupeKey: string) =>
	db
		.selectFrom("notifications")
		.select("eventId")
		.where("channel", "=", channel)
		.where("dedupeKey", "=", dedupeKey)
		.executeTakeFirst()

/** An email service's later report on one of our emails: delivered or bounced, kept on it; a repeat changes nothing.
 * A delivery also proves it was sent, so it isn't sent again. False if the email isn't ours. */
export async function receiveDeliveryReport(channel: string, report: Report) {
	if (!(await emailOf(channel, report.dedupeKey))) return false
	await db
		.updateTable("notifications")
		.set({ delivery: report.status, deliveryReportedAt: sql<Date>`now()` })
		.set({ sentAt: sql<Date>`coalesce(sent_at, now())` })
		.where("channel", "=", channel)
		.where("dedupeKey", "=", report.dedupeKey)
		.where("delivery", "is distinct from", report.status)
		.execute()
	return true
}
