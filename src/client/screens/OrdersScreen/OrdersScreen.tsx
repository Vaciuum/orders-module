import { useCallback } from "react"
import { formatMoney } from "#lib/formatMoney/formatMoney.ts"
import { api } from "../../api/api.ts"
import { useLoad } from "../../api/useLoad.ts"
import type { ScreenProps } from "../../state/ScreenProps.ts"
import { StatusBadges } from "../common/StatusBadges.tsx"

/** The customer's orders, newest first. */
export function OrdersScreen({ email }: ScreenProps) {
	const orders = useLoad(useCallback(() => api.listOrders({ email }), [email]))
	return (
		<section>
			<h1>My orders</h1>
			{orders.error && <p className="error">{orders.error}</p>}
			{orders.data?.length === 0 && <p className="muted">No orders yet.</p>}
			<ul className="orders">
				{orders.data?.map((order) => (
					<li key={order.id}>
						<a className="card" href={`#/orders/${order.id}`}>
							<strong>{formatMoney(order.totalMinor, order.currency)}</strong>
							<span className="muted">
								{new Date(order.createdAt).toLocaleString()}
							</span>
							<StatusBadges {...order} />
						</a>
					</li>
				))}
			</ul>
		</section>
	)
}
