import { getByName } from "#lib/getByName/getByName.ts"
import { runUntilEmpty } from "#lib/runUntilEmpty/runUntilEmpty.ts"
import { db } from "../../db/connection.ts"
import type { Sender } from "../../providers/notifications/contract.ts"
import { claimDue } from "./claimDue.ts"
import { compose } from "./compose.ts"
import { markSent } from "./markSent.ts"
import { recordFailure } from "./recordFailure.ts"

type Senders = Record<string, Sender>

const sendNext = async (senders: Senders) => {
	const due = await claimDue()
	if (!due) return false
	try {
		await getByName(senders, due.channel).send(await compose(db, due))
		await markSent(db, due)
	} catch (error) {
		await recordFailure(db, due, error)
	}
	return true
}

/** Claim the next due notification (a short lease) → compose → send with no lock held → mark it sent, or keep why it failed. Returns how many. */
export const sendNotifications = (senders: Senders) =>
	runUntilEmpty(() => sendNext(senders))
