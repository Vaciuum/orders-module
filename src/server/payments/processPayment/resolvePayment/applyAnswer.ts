import type { Selectable } from "kysely"
import { db } from "../../../db/connection.ts"
import { lockOrder } from "../../../db/functions/lockOrder.ts"
import type { Payments } from "../../../db/schema/database.ts"
import { changeStatus } from "../../../orders/changeStatus/changeStatus.ts"
import type { PaymentProvider } from "../../../providers/payments/contract.ts"
import type { PaymentAction } from "../PaymentAction.ts"
import { giveBack } from "./giveBack.ts"
import { recordAnswer } from "./recordAnswer.ts"

type Answer = Awaited<ReturnType<PaymentProvider["charge"]>>

/** Commit 2, the order locked for milliseconds: record the answer once → a success moves the order on,
 * or, if the order expired meanwhile, a charge's money is given back. Returns that give-back, to be sent. */
export const applyAnswer = (
	action: PaymentAction,
	payment: Selectable<Payments>,
	answer: Answer,
) =>
	db.transaction().execute(async (trx) => {
		const order = await lockOrder(trx, payment.orderId)
		const recorded = await recordAnswer(trx, payment.id, answer)
		if (!recorded || answer.outcome !== "succeeded") return undefined
		if (order.paymentStatus === action.from) {
			await changeStatus(trx, order.id, action.from, action.to)
			return undefined
		}
		return action.kind === "charge" ? giveBack(trx, payment) : undefined
	})
