import { getByName } from "#lib/getByName/getByName.ts"
import type { Database } from "../../db/Database.ts"
import { viewOrder } from "../../orders/viewOrder/viewOrder.ts"
import { orderConfirmation } from "../messages/orderConfirmation.ts"
import type { claimDue } from "./claimDue.ts"

type Due = NonNullable<Awaited<ReturnType<typeof claimDue>>>

/** Which message each status change sends; built at send time from the order's own copy. */
const messages: Record<string, typeof orderConfirmation> = {
	paid: orderConfirmation,
}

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
