import { db } from "../db/connection.ts"
import { lockExpiredOrder } from "./expireOrders/lockExpiredOrder.ts"
import { transition } from "./transition.ts"

const expireNext = () =>
	db.transaction().execute(async (trx) => {
		const order = await lockExpiredOrder(trx)
		if (order) await transition(trx, order.id, "unpaid", "expired")
		return order !== undefined
	})

/** Expire every unpaid order past its deadline, one commit each. Returns how many. */
export async function expireOrders() {
	let expired = 0
	while (await expireNext()) expired += 1
	return expired
}
