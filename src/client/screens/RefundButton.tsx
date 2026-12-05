import type { OrderView } from "@orders/shared/views/OrderView.ts"
import { api } from "../api.ts"
import { useAction } from "../app/useAction.ts"
import { useIntentKey } from "../app/useIntentKey.ts"

type Props = { order: OrderView; onDone: () => void }

/** A full refund; a double click carries the same key, so it refunds once. */
export function RefundButton({ order, onDone }: Props) {
	const [key] = useIntentKey()
	const refund = useAction(
		() => api.refundOrder({ orderId: order.id, idempotencyKey: key }),
		onDone,
	)
	return (
		<div className="refund">
			<button
				type="button"
				className="secondary"
				disabled={refund.pending}
				onClick={refund.run}
			>
				Request a full refund
			</button>
			{refund.error && <p className="error">{refund.error}</p>}
		</div>
	)
}
