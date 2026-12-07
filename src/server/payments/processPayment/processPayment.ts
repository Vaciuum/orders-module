import { db } from "../../db/connection.ts"
import { viewOrder } from "../../orders/viewOrder/viewOrder.ts"
import { paymentProviders } from "../../providers/payments/installed.ts"
import type { PaymentAction } from "./PaymentAction.ts"
import { recordAttempt } from "./recordAttempt/recordAttempt.ts"
import { resolvePayment } from "./resolvePayment/resolvePayment.ts"

type Request = Parameters<typeof recordAttempt>[1]

/** Record the attempt (commit 1) → call the provider with no lock held → apply its answer (commit 2).
 * A key seen before replays the first attempt instead of calling again. */
export const processPayment =
	(action: PaymentAction) =>
	async (request: Request, providers = paymentProviders) => {
		const { order, payment, isNew } = await recordAttempt(action, request)
		if (isNew) await resolvePayment(action, order, payment, providers)
		return viewOrder(db, request.orderId)
	}
