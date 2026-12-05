import type { PaymentStatus } from "../../db/schema/database.ts"
import { Refusal } from "../../Refusal.ts"

/** Refuses unless the order is in the status this change starts from. */
export function mustBe(
	order: { paymentStatus: PaymentStatus },
	from: PaymentStatus,
	to: PaymentStatus,
) {
	if (order.paymentStatus !== from) {
		throw new Refusal(
			`Only ${from} orders can become ${to}; this one is ${order.paymentStatus}`,
		)
	}
}
