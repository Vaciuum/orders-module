import { named } from "@orders/lib/named.ts"
import type { OrderView } from "@orders/shared/views/OrderView.ts"
import { PayForm } from "./PayForm.tsx"
import { RefundButton } from "./RefundButton.tsx"

/** One form per action the server says is available now. */
const forms: Record<string, typeof PayForm> = {
	pay: PayForm,
	refund: RefundButton,
}

export function OrderActions({
	order,
	onDone,
}: {
	order: OrderView
	onDone: () => void
}) {
	if (order.actions.length === 0)
		return <p className="muted">Nothing more to do with this order.</p>
	return (
		<>
			{order.actions.map((action) => {
				const Form = named(forms, action)
				return <Form key={action} order={order} onDone={onDone} />
			})}
		</>
	)
}
