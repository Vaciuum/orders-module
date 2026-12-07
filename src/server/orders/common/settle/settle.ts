import { db } from "../../../db/connection.ts"
import { transition } from "../transition/transition.ts"
import { viewOrder } from "../viewOrder/viewOrder.ts"
import { lockOrder } from "./lockOrder.ts"
import { mustBe } from "./mustBe.ts"
import { paymentSeen } from "./paymentSeen.ts"
import { recordPayment } from "./recordPayment.ts"
import type { Settlement } from "./Settlement.ts"

type Request = { orderId: string; idempotencyKey: string }

/** Lock the order → replay a seen key, or check → call the provider → record → transition. One commit. */
export const settle =
	<R extends Request>(settlement: Settlement<R>) =>
	async (request: R) => {
		await db.transaction().execute(async (trx) => {
			const order = await lockOrder(trx, request.orderId)
			if (await paymentSeen(trx, order.id, request.idempotencyKey)) return
			mustBe(order, settlement.from, settlement.to)
			const call = await settlement.callProvider(trx, order, request)
			await recordPayment(
				trx,
				order.id,
				settlement.kind,
				call,
				request.idempotencyKey,
			)
			if (call.outcome === "succeeded")
				await transition(trx, order.id, settlement.from, settlement.to)
		})
		return viewOrder(db, request.orderId)
	}
