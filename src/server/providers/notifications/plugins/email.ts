import { z } from "zod"
import { readEnv } from "#lib/readEnv/readEnv.ts"
import type { Sender } from "../contract.ts"

/** The share of sends that fail on purpose, to show retries working. */
const failureRate = Number(readEnv("SIMULATED_EMAIL_FAILURE_RATE"))

const report = z.object({
	dedupeKey: z.string().min(1),
	status: z.enum(["delivered", "bounced"]),
})

/** Simulated email: printed to the worker's output instead of sent; a broken address is refused for good. Its delivery reports aren't signed. */
export const email: Sender = {
	recipientFor: ({ email }) => email,
	async send({ to, subject, body, dedupeKey }) {
		if (!z.email().safeParse(to).success) return "refused"
		if (Math.random() < failureRate)
			throw new Error("Simulated temporary email failure")
		console.log(`\nTo: ${to} [${dedupeKey}]\nSubject: ${subject}\n\n${body}\n`)
		return "accepted"
	},
	parseWebhook: ({ body }) => report.safeParse(body).data,
}
