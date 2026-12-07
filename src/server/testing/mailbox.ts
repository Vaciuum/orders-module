import type { Message, Sender } from "../providers/notifications/contract.ts"

const sent: Message[] = []

/** Senders a test controls: one that delivers into `sent`, one whose server is down. */
export const mailbox = {
	sent,
	working: {
		email: {
			recipientFor: ({ email }) => email,
			send: async (message: Message) => void sent.push(message),
			parseWebhook: () => undefined,
		},
	} satisfies Record<string, Sender>,
	failing: {
		email: {
			recipientFor: ({ email }) => email,
			send: () => Promise.reject(new Error("mail server down")),
			parseWebhook: () => undefined,
		},
	} satisfies Record<string, Sender>,
	empty: () => void sent.splice(0),
}
