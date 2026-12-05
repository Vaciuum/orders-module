import { useCallback } from "react"
import { api } from "../api.ts"
import { money } from "../app/money.ts"
import type { ScreenProps } from "../app/ScreenProps.ts"
import { useLoad } from "../app/useLoad.ts"
import { StatusBadges } from "./StatusBadges.tsx"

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
							<strong>{money(order.totalMinor, order.currency)}</strong>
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
