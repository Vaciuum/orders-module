import type { Selectable } from "kysely"
import { getByName } from "#lib/getByName/getByName.ts"
import type { Customers } from "../../db/schema/database.ts"
import type { Sender } from "../../providers/notifications/contract.ts"

/** Who each channel sends to, asked of that channel's own sender; a channel with no address for this customer is skipped. */
export const recipientsFor = (
	customer: Selectable<Customers>,
	channels: string[],
	senders: Record<string, Sender>,
) =>
	channels.flatMap((channel) => {
		const recipient = getByName(senders, channel).recipientFor(customer)
		return recipient === undefined ? [] : [{ channel, recipient }]
	})
