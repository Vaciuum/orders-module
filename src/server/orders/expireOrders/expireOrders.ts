import { runUntilEmpty } from "#lib/runUntilEmpty/runUntilEmpty.ts"
import { db } from "../../db/connection.ts"
import { changeStatus } from "../changeStatus/changeStatus.ts"
import { lockExpiredOrder } from "./lockExpiredOrder.ts"

const expireNext = () =>
	db.transaction().execute(async (trx) => {
		const order = await lockExpiredOrder(trx)
		if (order) await changeStatus(trx, order.id, "unpaid", "expired")
		return order !== undefined
	})

/** Expire every unpaid order past its deadline, one commit each. Returns how many. */
export const expireOrders = () => runUntilEmpty(expireNext)
