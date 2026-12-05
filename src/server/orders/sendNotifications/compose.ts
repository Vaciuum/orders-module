import { named } from "@orders/lib/named.ts"
import type { Database } from "../../db/Database.ts"
import { viewOrder } from "../viewOrder.ts"
import type { claimDue } from "./claimDue.ts"
import { orderConfirmation } from "./orderConfirmation.ts"

type Due = NonNullable<Awaited<ReturnType<typeof claimDue>>>

/** Which message each status change sends; built at send time from the order's own copy. */
const messages: Record<string, typeof orderConfirmation> = {
	paid: orderConfirmation,
}

export async function compose(db: Database, due: Due) {
	const message = named(
		messages,
		due.toStatus,
	)(await viewOrder(db, due.orderId))
	return {
		...message,
		to: due.recipient,
		dedupeKey: `${due.eventId}:${due.channel}`,
	}
}
