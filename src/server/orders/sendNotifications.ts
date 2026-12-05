import { named } from "@orders/lib/named.ts"
import { db } from "../db/connection.ts"
import type { Sender } from "../providers/Sender.ts"
import { claimDue } from "./sendNotifications/claimDue.ts"
import { compose } from "./sendNotifications/compose.ts"
import { markSent } from "./sendNotifications/markSent.ts"
import { scheduleRetry } from "./sendNotifications/scheduleRetry.ts"

type Senders = Record<string, Sender>

const sendNext = (senders: Senders) =>
	db.transaction().execute(async (trx) => {
		const due = await claimDue(trx)
		if (!due) return false
		try {
			await named(senders, due.channel).send(await compose(trx, due))
			await markSent(trx, due)
		} catch (error) {
			await scheduleRetry(trx, due, error)
		}
		return true
	})

/** Claim the next due notification → compose → send → mark sent, or schedule a retry. One commit each. */
export async function sendNotifications(senders: Senders) {
	let tried = 0
	while (await sendNext(senders)) tried += 1
	return tried
}
