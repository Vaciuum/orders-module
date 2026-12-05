import type { Message, Sender } from "../providers/Sender.ts"

const sent: Message[] = []

/** Senders a test controls: one that delivers into `sent`, one whose server is down. */
export const mailbox = {
	sent,
	working: {
		email: { send: async (message: Message) => void sent.push(message) },
	} satisfies Record<string, Sender>,
	failing: {
		email: { send: () => Promise.reject(new Error("mail server down")) },
	} satisfies Record<string, Sender>,
	empty: () => void sent.splice(0),
}
