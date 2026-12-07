import { getByName } from "#lib/getByName/getByName.ts"
import type { OrderView } from "#shared/views/OrderView.ts"
import { CancelButton } from "./CancelButton.tsx"
import { PayForm } from "./PayForm.tsx"
import { RefundButton } from "./RefundButton.tsx"

/** One form per action the server says is available now. */
const forms: Record<string, typeof PayForm> = {
	pay: PayForm,
	refund: RefundButton,
	cancel: CancelButton,
}

export function OrderActions({
	order,
	onDone,
}: {
	order: OrderView
	onDone: () => void
}) {
	if (order.payments.some((payment) => payment.outcome === "pending"))
		return (
			<p className="muted">
				Your payment is being processed. This page updates when the bank
				answers.
			</p>
		)
	if (order.actions.length === 0)
		return <p className="muted">Nothing more to do with this order.</p>
	return (
		<div className="actions">
			{order.actions.map((action) => {
				const Form = getByName(forms, action)
				return <Form key={action} order={order} onDone={onDone} />
			})}
		</div>
	)
}
