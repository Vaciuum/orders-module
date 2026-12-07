import { sql } from "kysely"
import { db } from "../db/connection.ts"

const justPast = sql<Date>`now() - interval '1 ms'`

/** Moves a deadline into the past instead of waiting for it. */
export const clock = {
	pastDeadline: (orderId: string) =>
		db
			.updateTable("orders")
			.set({ expiresAt: justPast })
			.where("id", "=", orderId)
			.execute(),
	notificationsDue: () =>
		db
			.updateTable("notifications")
			.set({ nextAttemptAt: justPast })
			.where("sentAt", "is", null)
			.execute(),
	paymentsDue: () =>
		db
			.updateTable("payments")
			.set({ nextAttemptAt: justPast })
			.where("outcome", "=", "pending")
			.execute(),
}
