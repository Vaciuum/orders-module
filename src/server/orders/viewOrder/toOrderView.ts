import { formatTime } from "#lib/formatTime/formatTime.ts"
import type { OrderView } from "#shared/views/OrderView.ts"
import { actionsFor } from "../changeStatus/actionsFor.ts"
import { orderStatusOf } from "../changeStatus/orderStatusOf.ts"
import type { readOrder } from "./readOrder.ts"

type Row = NonNullable<Awaited<ReturnType<typeof readOrder>>>

const inFlight = (payments: Row["payments"]) =>
	payments.some((payment) => payment.outcome === "pending")

/** The stored order as the customer sees it: both statuses, next actions (none while a payment is in flight), UTC moments. */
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
		actions: inFlight(order.payments) ? [] : actionsFor(paymentStatus),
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
