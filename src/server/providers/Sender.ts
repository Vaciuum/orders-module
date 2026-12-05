/** A message to one recipient; `dedupeKey` lets the channel drop a repeat. */
export type Message = {
	to: string
	subject: string
	body: string
	dedupeKey: string
}

/** All the core knows about notifying: a sender can send a message. */
export type Sender = { send(message: Message): Promise<void> }
