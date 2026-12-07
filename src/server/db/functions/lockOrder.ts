import { requireOrder } from "../../orders/requireOrder.ts"
import type { Database } from "../Database.ts"
import { paymentStatusNow } from "./paymentStatusNow.ts"

/** Holds the order row for this commit; the expiry sweep skips it meanwhile. */
export async function lockOrder(db: Database, orderId: string) {
	const order = await db
		.selectFrom("orders")
		.select(["id", "totalMinor", "currency"])
		.select(paymentStatusNow.as("paymentStatus"))
		.where("id", "=", orderId)
		.forUpdate()
		.executeTakeFirst()
	return requireOrder(order, orderId)
}
