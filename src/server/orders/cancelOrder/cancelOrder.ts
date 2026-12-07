import { db } from "../../db/connection.ts"
import { lockOrder } from "../../db/functions/lockOrder.ts"
import { noneInFlight } from "../../db/functions/noneInFlight.ts"
import { changeStatus } from "../changeStatus/changeStatus.ts"
import { mustBe } from "../mustBe.ts"
import { viewOrder } from "../viewOrder/viewOrder.ts"

/** Cancel an unpaid order: the same as its deadline passing, but chosen by the customer. Refused while a payment
 * is in flight; cancelling twice ends in the same state. One commit. */
export async function cancelOrder({ orderId }: { orderId: string }) {
	await db.transaction().execute(async (trx) => {
		const order = await lockOrder(trx, orderId)
		if (order.paymentStatus === "cancelled") return
		mustBe(order, "unpaid", "cancelled")
		await noneInFlight(trx, order.id, "charge")
		await changeStatus(trx, order.id, "unpaid", "cancelled")
	})
	return viewOrder(db, orderId)
}
