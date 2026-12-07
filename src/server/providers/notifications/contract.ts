import type { Selectable } from "kysely"
import type { Customers } from "../../db/schema/database.ts"
import type { Webhook } from "../Webhook.ts"

/** A message to one recipient; `dedupeKey` lets the channel drop a repeat, and names it in a later report. */
export type Message = {
	to: string
	subject: string
	body: string
	dedupeKey: string
}

type DeliveryReport = { dedupeKey: string; status: "delivered" | "bounced" }

/** All the core knows about notifying: a sender knows its own recipient for a customer, sends a message, and reads its service's later report on it. */
export type Sender = {
	/** This channel's address for the customer (an email address, a phone number…); `undefined` if it has none. */
	recipientFor(customer: Selectable<Customers>): string | undefined
	send(message: Message): Promise<void>
	/** A webhook this service sent about one of our messages; `undefined` if it isn't one. A real service verifies its signature in `headers`. */
	parseWebhook(request: Webhook): DeliveryReport | undefined
}
