import { fingerprint } from "#lib/fingerprint/fingerprint.ts"
import { db } from "../../../db/connection.ts"
import { lockOrder } from "../../../db/functions/lockOrder.ts"
import { noneInFlight } from "../../../db/functions/noneInFlight.ts"
import { mustBe } from "../../../orders/mustBe.ts"
import { requireSameRequest } from "../../../orders/requireSameRequest.ts"
import type { PaymentAction } from "../PaymentAction.ts"
import { insertAttempt } from "./insertAttempt.ts"
import { paymentByKey } from "./paymentByKey.ts"

type Request = {
	orderId: string
	idempotencyKey: string
	paymentMethod?: string
}

/** Commit 1, the order locked for milliseconds: replay a key already seen (refused if reused for a different request), or check → refuse a second call in flight → write the attempt as pending. */
export const recordAttempt = (action: PaymentAction, request: Request) =>
	db.transaction().execute(async (trx) => {
		const order = await lockOrder(trx, request.orderId)
		const seen = await paymentByKey(trx, order.id, request.idempotencyKey)
		if (seen)
			return { order, payment: requireSameRequest(seen, request), isNew: false }
		mustBe(order, action.from, action.to)
		await noneInFlight(trx, order.id, action.kind)
		const payment = await insertAttempt(trx, {
			orderId: order.id,
			kind: action.kind,
			provider: await action.providerFor(trx, order.id),
			paymentMethod: request.paymentMethod ?? null,
			idempotencyKey: request.idempotencyKey,
			requestFingerprint: fingerprint(request),
		})
		return { order, payment, isNew: true }
	})
