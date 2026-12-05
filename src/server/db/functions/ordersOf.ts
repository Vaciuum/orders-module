import type { Database } from "../Database.ts"
import { paymentStatusNow } from "./paymentStatusNow.ts"

/** A customer's orders, newest first, each status as of the database clock. */
export const ordersOf = (db: Database, customerId: string) =>
	db
		.selectFrom("orders")
		.select(["id", "createdAt", "currency", "totalMinor"])
		.select(paymentStatusNow.as("paymentStatus"))
		.where("customerId", "=", customerId)
		.orderBy("createdAt", "desc")
		.execute()
