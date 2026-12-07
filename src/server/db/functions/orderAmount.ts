import type { Database } from "../Database.ts"

/** What a provider call needs from an order: its id, total and currency. */
export const orderAmount = (db: Database, orderId: string) =>
	db
		.selectFrom("orders")
		.select(["id", "totalMinor", "currency"])
		.where("id", "=", orderId)
		.executeTakeFirstOrThrow()
