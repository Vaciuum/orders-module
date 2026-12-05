import type { OrderView } from "@orders/shared/views/OrderView.ts"
import { useNow } from "../app/useNow.ts"
import { config } from "../config.ts"

const minutesAndSeconds = (ms: number) => {
	const seconds = Math.max(0, Math.round(ms / 1_000))
	return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
}

/** How long an unpaid order has left; the server decides, this only counts down. */
export function Deadline({ order }: { order: OrderView }) {
	const now = useNow(config.clockTickMs)
	if (order.paymentStatus !== "unpaid") return null
	const left = Date.parse(order.expiresAt) - now
	return (
		<p className="deadline">
			Pay within {minutesAndSeconds(left)}, or the order expires and its stock
			is released.
		</p>
	)
}
