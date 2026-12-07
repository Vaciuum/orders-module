import { getByName } from "#lib/getByName/getByName.ts"
import type { Database } from "../../db/Database.ts"
import { viewOrder } from "../../orders/viewOrder/viewOrder.ts"
import { messages } from "../messages.ts"
import type { claimDue } from "./claimDue.ts"

type Due = NonNullable<Awaited<ReturnType<typeof claimDue>>>

/** The message for the status the order moved to, built at send time from the order's own copy. */
export async function compose(db: Database, due: Due) {
	const message = getByName(
		messages,
		due.toStatus,
	)(await viewOrder(db, due.orderId))
	return {
		...message,
		to: due.recipient,
		dedupeKey: due.dedupeKey,
	}
}
