import { formatTime } from "#lib/formatTime/formatTime.ts"
import type { OrderSummary } from "#shared/views/OrderSummary.ts"
import { db } from "../db/connection.ts"
import { customerByEmail } from "../db/functions/customerByEmail.ts"
import { ordersOf } from "../db/functions/ordersOf.ts"
import { orderStatusOf } from "../orders/common/transition/orderStatusOf.ts"

/** Find the customer → their orders, with both statuses. */
export async function listOrders({
	email,
}: {
	email: string
}): Promise<OrderSummary[]> {
	const customer = await customerByEmail(db, email)
	const rows = await ordersOf(db, customer.id)
	return rows.map(({ createdAt, paymentStatus, ...order }) => ({
		...order,
		createdAt: formatTime(createdAt),
		paymentStatus,
		orderStatus: orderStatusOf[paymentStatus],
	}))
}
