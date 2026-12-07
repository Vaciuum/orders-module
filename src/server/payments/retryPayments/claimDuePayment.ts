import { type Selectable, sql } from "kysely"
import { db } from "../../db/connection.ts"
import { leaseDue } from "../../db/functions/leaseDue.ts"
import { orderAmount } from "../../db/functions/orderAmount.ts"
import type { Payments } from "../../db/schema/database.ts"
import { policy } from "../../policy.ts"

const waiting = sql`outcome = 'pending'`
const wait = {
	firstMs: policy.paymentFirstRetryMs,
	longestMs: policy.paymentLongestRetryMs,
}

/** The next pending call that is due, leased so no other worker re-sends it meanwhile, with the amount it needs. */
export async function claimDuePayment() {
	const payment = await leaseDue<Selectable<Payments>>(
		"payments",
		waiting,
		wait,
	)
	if (!payment) return undefined
	return { payment, order: await orderAmount(db, payment.orderId) }
}
