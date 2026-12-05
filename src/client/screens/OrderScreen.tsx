import type { OrderView } from "@orders/shared/views/OrderView.ts"
import { useCallback } from "react"
import { api } from "../api.ts"
import type { ScreenProps } from "../app/ScreenProps.ts"
import { useEvery } from "../app/useEvery.ts"
import { useLoad } from "../app/useLoad.ts"
import { config } from "../config.ts"
import { Deadline } from "./Deadline.tsx"
import { OrderActions } from "./OrderActions.tsx"
import { OrderActivity } from "./OrderActivity.tsx"
import { StatusBadges } from "./StatusBadges.tsx"
import { Totals } from "./Totals.tsx"

const OrderDetails = ({
	order,
	onChange,
}: {
	order: OrderView
	onChange: () => void
}) => (
	<article>
		<h1>Order {order.id.slice(0, 8)}</h1>
		<StatusBadges {...order} />
		<Deadline order={order} />
		<div className="columns">
			<section className="card">
				<Totals quote={order} />
			</section>
			<section className="card">
				<OrderActions order={order} onDone={onChange} />
				<OrderActivity order={order} />
			</section>
		</div>
	</article>
)

/** One order, kept fresh while open, so expiry and the email show up without a reload. */
export function OrderScreen({ orderId }: ScreenProps) {
	const order = useLoad(useCallback(() => api.getOrder({ orderId }), [orderId]))
	useEvery(config.refreshEveryMs, order.reload)
	if (order.error) return <p className="error">{order.error}</p>
	if (!order.data) return <p className="muted">Loading…</p>
	return <OrderDetails order={order.data} onChange={order.reload} />
}
