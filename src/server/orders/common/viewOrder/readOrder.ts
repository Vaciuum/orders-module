import type { Database } from "../../../db/Database.ts"
import { paymentStatusNow } from "../../../db/functions/paymentStatusNow.ts"
import { orderDetails } from "./orderDetails.ts"

const orderColumns = [
	"id",
	"currency",
	"deliveryCountry",
	"couponCode",
	"discountBps",
	"vatRateBps",
	"subtotalMinor",
	"discountMinor",
	"vatMinor",
	"totalMinor",
	"createdAt",
	"expiresAt",
] as const

/** One order with everything about it, its status as of the database clock. */
export const readOrder = (db: Database, orderId: string) =>
	db
		.selectFrom("orders")
		.select(orderColumns)
		.select(paymentStatusNow.as("paymentStatus"))
		.select(orderDetails)
		.where("id", "=", orderId)
		.executeTakeFirst()
