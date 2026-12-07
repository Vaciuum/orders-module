import { formatMoney } from "#lib/formatMoney/formatMoney.ts"
import type { OrderView } from "#shared/views/OrderView.ts"
import { policy } from "../../policy.ts"

/** Sent when an order is refunded (the file name is the status): the full amount going back. */
export function refundConfirmation(order: OrderView) {
	const total = formatMoney(
		order.totalMinor,
		order.currency,
		policy.messageLocale,
	)
	return {
		subject: "Your refund is on its way",
		body: `We have refunded ${total} for your order ${order.id}.`,
	}
}
