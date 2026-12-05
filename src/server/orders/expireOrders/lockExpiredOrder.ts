import { sql } from "kysely"
import type { Database } from "../../db/Database.ts"

/** The oldest unpaid order past its deadline that no one else holds (a payment may). */
export const lockExpiredOrder = (db: Database) =>
	db
		.selectFrom("orders")
		.select("id")
		.where("paymentStatus", "=", "unpaid")
		.where("expiresAt", "<=", sql<Date>`now()`)
		.orderBy("expiresAt")
		.limit(1)
		.forUpdate()
		.skipLocked()
		.executeTakeFirst()
