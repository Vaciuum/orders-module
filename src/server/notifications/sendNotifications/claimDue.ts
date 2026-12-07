import { type Selectable, sql } from "kysely"
import { db } from "../../db/connection.ts"
import { leaseDue } from "../../db/functions/leaseDue.ts"
import type { Notifications } from "../../db/schema/database.ts"
import { policy } from "../../policy.ts"

const waiting = sql`sent_at IS NULL AND delivery IS NULL`
const wait = {
	firstMs: policy.notificationFirstRetryMs,
	longestMs: policy.notificationLongestRetryMs,
}

const eventOf = (eventId: number) =>
	db
		.selectFrom("orderEvents")
		.select(["orderId", "toStatus"])
		.where("id", "=", eventId)
		.executeTakeFirstOrThrow()

/** The next unsent notification that is due (an unsent one is retried until it is sent or refused for good), leased so no other worker sends it meanwhile, with the order change it is about. */
export async function claimDue() {
	const due = await leaseDue<Selectable<Notifications>>(
		"notifications",
		waiting,
		wait,
	)
	if (!due) return undefined
	return { ...due, ...(await eventOf(due.eventId)) }
}
