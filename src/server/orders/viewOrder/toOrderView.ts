import { iso } from "@orders/lib/iso.ts"
import type { OrderView } from "@orders/shared/views/OrderView.ts"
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
		createdAt: iso(createdAt),
		expiresAt: iso(expiresAt),
		payments: order.payments.map((payment) => ({
			...payment,
			occurredAt: iso(payment.occurredAt),
		})),
		history: order.history.map((event) => ({
			...event,
			occurredAt: iso(event.occurredAt),
		})),
		notifications: order.notifications.map((sent) => ({
			...sent,
			sentAt: sent.sentAt && iso(sent.sentAt),
		})),
	}
}
