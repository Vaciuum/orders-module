import { z } from "zod"
import { readEnv } from "#lib/readEnv/readEnv.ts"
import type { Sender } from "../contract.ts"

/** The share of sends that fail on purpose, to show retries working. */
const failureRate = Number(readEnv("SIMULATED_EMAIL_FAILURE_RATE"))

/** Tags already sent: a repeat is answered "accepted" without sending again, as a real service does with dedupe keys.
 * Kept in memory, so a restart forgets them. */
const sent = new Set<string>()

const report = z.object({
	dedupeKey: z.string().min(1),
	status: z.enum(["delivered", "bounced"]),
})

/** Simulated email: printed to the worker's output instead of sent; a repeat of a tag is skipped, a broken address is refused for good. Its delivery reports aren't signed. */
export const email: Sender = {
	recipientFor: ({ email }) => email,
	async send({ to, subject, body, dedupeKey }) {
		if (!z.email().safeParse(to).success) return "refused"
		if (sent.has(dedupeKey)) return "accepted"
		if (Math.random() < failureRate)
			throw new Error("Simulated temporary email failure")
		console.log(`\nTo: ${to} [${dedupeKey}]\nSubject: ${subject}\n\n${body}\n`)
		sent.add(dedupeKey)
		return "accepted"
	},
	parseWebhook: ({ body }) => report.safeParse(body).data,
}
