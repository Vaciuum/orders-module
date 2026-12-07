import { useCallback } from "react"
import type { OrderView } from "#shared/views/OrderView.ts"
import { api } from "../../api/api.ts"
import { useLoad } from "../../api/useLoad.ts"
import { policy } from "../../policy.ts"
import type { ScreenProps } from "../../state/ScreenProps.ts"
import { useRepeatingTimer } from "../../time/useRepeatingTimer.ts"
import { StatusBadges } from "../common/StatusBadges.tsx"
import { Totals } from "../common/Totals.tsx"
import { Deadline } from "./Deadline.tsx"
import { OrderActions } from "./OrderActions.tsx"
import { OrderActivity } from "./OrderActivity.tsx"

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
	useRepeatingTimer(policy.refreshEveryMs, order.reload)
	if (order.error) return <p className="error">{order.error}</p>
	if (!order.data) return <p className="muted">Loading…</p>
	return <OrderDetails order={order.data} onChange={order.reload} />
}
