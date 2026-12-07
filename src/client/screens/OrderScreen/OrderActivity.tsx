import type { OrderView } from "#shared/views/OrderView.ts"

const when = (moment: string) => new Date(moment).toLocaleString()

const emailState = (sent: OrderView["notifications"][number]) => {
	if (sent.sentAt)
		return `sent ${when(sent.sentAt)}${sent.delivery ? `, ${sent.delivery}` : ""}`
	return sent.lastError
		? `retrying after ${sent.attempts} failed attempt(s): ${sent.lastError}`
		: "queued"
}

/** Payment attempts, status history and confirmation emails, as they happened. */
export function OrderActivity({ order }: { order: OrderView }) {
	return (
		<ul className="activity">
			{order.payments.map((payment) => (
				<li key={payment.occurredAt + payment.kind}>
					{when(payment.occurredAt)}: {payment.kind} {payment.outcome} (
					{payment.provider}
					{payment.providerReference && `, ref ${payment.providerReference}`})
				</li>
			))}
			{order.history.map((event) => (
				<li key={event.occurredAt + event.toStatus}>
					{when(event.occurredAt)}: {event.fromStatus} → {event.toStatus}
				</li>
			))}
			{order.notifications.map((sent) => (
				<li key={sent.channel}>
					{sent.channel} to {sent.recipient}: {emailState(sent)}
				</li>
			))}
		</ul>
	)
}
