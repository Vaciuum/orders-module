import { db } from "../../db/connection.ts"
import { transition } from "../common/transition/transition.ts"
import { lockExpiredOrder } from "./lockExpiredOrder.ts"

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
