import { formatDuration } from "#lib/formatDuration/formatDuration.ts"
import type { OrderView } from "#shared/views/OrderView.ts"
import { policy } from "../../policy.ts"
import { useNow } from "../../time/useNow.ts"

/** How long an unpaid order has left; the server decides, this only counts down. */
export function Deadline({ order }: { order: OrderView }) {
	const now = useNow(policy.clockTickMs)
	if (order.paymentStatus !== "unpaid") return null
	const left = Date.parse(order.expiresAt) - now
	return (
		<p className="deadline">
			Pay within {formatDuration(left)}, or the order expires and its stock is
			released.
		</p>
	)
}
