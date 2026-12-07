import { formatTime } from "#lib/formatTime/formatTime.ts"
import type { OrderView } from "#shared/views/OrderView.ts"
import { actionsFor } from "../transition/actionsFor.ts"
import { orderStatusOf } from "../transition/orderStatusOf.ts"
import type { readOrder } from "./readOrder.ts"

type Row = NonNullable<Awaited<ReturnType<typeof readOrder>>>

/** The stored order as the customer sees it: both statuses, next actions, UTC moments. */
export function toOrderView({
	paymentStatus,
	createdAt,
	expiresAt,
	...order
}: Row): OrderView {
	return {
		...order,
		paymentStatus,
		orderStatus: orderStatusOf[paymentStatus],
		actions: actionsFor(paymentStatus),
		createdAt: formatTime(createdAt),
		expiresAt: formatTime(expiresAt),
		payments: order.payments.map((payment) => ({
			...payment,
			occurredAt: formatTime(payment.occurredAt),
		})),
		history: order.history.map((event) => ({
			...event,
			occurredAt: formatTime(event.occurredAt),
		})),
		notifications: order.notifications.map((sent) => ({
			...sent,
			sentAt: sent.sentAt && formatTime(sent.sentAt),
		})),
	}
}
