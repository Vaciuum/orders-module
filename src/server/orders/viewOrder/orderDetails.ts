import type { ExpressionBuilder } from "kysely"
import { jsonArrayFrom } from "kysely/helpers/postgres"
import type { DB } from "../../db/schema/database.ts"

type Orders = ExpressionBuilder<DB, "orders">

const lines = (eb: Orders) =>
	eb
		.selectFrom("orderLines")
		.select(["productId", "productName", "unitPriceMinor", "quantity"])
		.whereRef("orderLines.orderId", "=", "orders.id")
		.orderBy("productId")

const payments = (eb: Orders) =>
	eb
		.selectFrom("payments")
		.select(["kind", "outcome", "provider", "providerReference", "occurredAt"])
		.whereRef("payments.orderId", "=", "orders.id")
		.orderBy("occurredAt")

const history = (eb: Orders) =>
	eb
		.selectFrom("orderEvents")
		.select(["fromStatus", "toStatus", "occurredAt"])
		.whereRef("orderEvents.orderId", "=", "orders.id")
		.orderBy("orderEvents.id")

const notifications = (eb: Orders) =>
	eb
		.selectFrom("notifications")
		.innerJoin("orderEvents", "orderEvents.id", "notifications.eventId")
		.select([
			"channel",
			"recipient",
			"attempts",
			"sentAt",
			"lastError",
			"delivery",
		])
		.whereRef("orderEvents.orderId", "=", "orders.id")

/** The order's lines, payments, history and notifications, nested in the same query. */
export const orderDetails = (eb: Orders) => [
	jsonArrayFrom(lines(eb)).as("lines"),
	jsonArrayFrom(payments(eb)).as("payments"),
	jsonArrayFrom(history(eb)).as("history"),
	jsonArrayFrom(notifications(eb)).as("notifications"),
]
