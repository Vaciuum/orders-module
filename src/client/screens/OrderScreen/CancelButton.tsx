import type { OrderView } from "#shared/views/OrderView.ts"
import { api } from "../../api/api.ts"
import { useAction } from "../../api/useAction.ts"

type Props = { order: OrderView; onDone: () => void }

/** Cancel an unpaid order: its stock and coupon go back at once instead of when the deadline passes. */
export function CancelButton({ order, onDone }: Props) {
	const cancel = useAction(() => api.cancelOrder({ orderId: order.id }), onDone)
	return (
		<div className="cancel">
			<button
				type="button"
				className="secondary"
				disabled={cancel.pending}
				onClick={cancel.run}
			>
				Cancel this order
			</button>
			{cancel.error && <p className="error">{cancel.error}</p>}
		</div>
	)
}
