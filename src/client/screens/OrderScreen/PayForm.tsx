import type { FormEvent } from "react"
import { formatMoney } from "#lib/formatMoney/formatMoney.ts"
import type { OrderView } from "#shared/views/OrderView.ts"
import { CardChoice } from "./CardChoice.tsx"
import { usePayment } from "./usePayment.ts"

type Props = { order: OrderView; onDone: () => void }

/** A simulated card payment: the card decides whether it is approved. */
export function PayForm({ order, onDone }: Props) {
	const { card, choose, pay } = usePayment(order, onDone)
	const submit = (event: FormEvent) => {
		event.preventDefault()
		pay.run()
	}
	return (
		<form className="pay" onSubmit={submit}>
			{order.payments.at(-1)?.outcome === "failed" && (
				<p className="error">
					Your last payment was declined. You can try again.
				</p>
			)}
			<CardChoice card={card} onChoose={choose} />
			<button type="submit" disabled={pay.pending}>
				Pay {formatMoney(order.totalMinor, order.currency)}
			</button>
			{pay.error && <p className="error">{pay.error}</p>}
		</form>
	)
}
