import type { Database } from "../../../db/Database.ts"
import { paymentStatusNow } from "../../../db/functions/paymentStatusNow.ts"
import { orderOrRefuse } from "../orderOrRefuse.ts"

/** Holds the order row for this commit; the expiry sweep skips it meanwhile. */
export async function lockOrder(db: Database, orderId: string) {
	const order = await db
		.selectFrom("orders")
		.select(["id", "totalMinor", "currency"])
		.select(paymentStatusNow.as("paymentStatus"))
		.where("id", "=", orderId)
		.forUpdate()
		.executeTakeFirst()
	return orderOrRefuse(order, orderId)
}
