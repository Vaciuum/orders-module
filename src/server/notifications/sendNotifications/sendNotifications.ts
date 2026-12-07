import { getByName } from "#lib/getByName/getByName.ts"
import { runUntilEmpty } from "#lib/runUntilEmpty/runUntilEmpty.ts"
import { db } from "../../db/connection.ts"
import type { Sender } from "../../providers/notifications/contract.ts"
import { claimDue } from "./claimDue.ts"
import { compose } from "./compose.ts"
import { recordAnswer } from "./recordAnswer.ts"
import { recordFailure } from "./recordFailure.ts"

type Senders = Record<string, Sender>

const sendNext = async (senders: Senders) => {
	const due = await claimDue()
	if (!due) return false
	try {
		const sender = getByName(senders, due.channel)
		await recordAnswer(db, due, await sender.send(await compose(db, due)))
	} catch (error) {
		await recordFailure(db, due, error)
	}
	return true
}

/** Claim the next due notification (a short lease) → compose → send with no lock held → record the answer (sent, or refused for good), or keep why it failed. Returns how many. */
export const sendNotifications = (senders: Senders) =>
	runUntilEmpty(() => sendNext(senders))
