import type { PaymentStatus } from "../../../db/schema/database.ts"
import { Refusal } from "../../../orders/Refusal.ts"

/** Refuses unless the order is in the status this change starts from. */
export function mustBe(
	order: { paymentStatus: PaymentStatus },
	from: PaymentStatus,
	to: PaymentStatus,
) {
	if (order.paymentStatus !== from) {
		throw new Refusal({
			code: "WRONG_STATUS",
			from,
			to,
			status: order.paymentStatus,
		})
	}
}
