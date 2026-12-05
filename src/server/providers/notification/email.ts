import { requiredEnv } from "@orders/lib/requiredEnv.ts"
import type { Sender } from "../Sender.ts"

/** The share of sends that fail on purpose, to show retries working. */
const failureRate = Number(requiredEnv("SIMULATED_EMAIL_FAILURE_RATE"))

/** Simulated email: printed to the worker's output instead of sent. */
export const email: Sender = {
	async send({ to, subject, body, dedupeKey }) {
		if (Math.random() < failureRate)
			throw new Error("Simulated temporary email failure")
		console.log(
			`\n✉️  To: ${to} [${dedupeKey}]\nSubject: ${subject}\n\n${body}\n`,
		)
	},
}
