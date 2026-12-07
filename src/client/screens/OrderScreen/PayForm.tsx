import { type FormEvent, useState } from "react"
import { formatMoney } from "#lib/formatMoney/formatMoney.ts"
import type { OrderView } from "#shared/views/OrderView.ts"
import { api } from "../../api/api.ts"
import { useAction } from "../../api/useAction.ts"
import { useIntentKey } from "../../api/useIntentKey.ts"
import { CardChoice } from "./CardChoice.tsx"
import { testCards } from "./testCards.ts"

type Props = { order: OrderView; onDone: () => void }

/** A simulated card payment: the card decides whether it is approved. Each attempt has its own key. */
export function PayForm({ order, onDone }: Props) {
	const [card, setCard] = useState(testCards.approved)
	const [key, renewKey] = useIntentKey()
	const pay = useAction(
		() =>
			api.payOrder({
				orderId: order.id,
				paymentMethod: card,
				idempotencyKey: key,
			}),
		onDone,
	)
	const submit = (event: FormEvent) => {
		event.preventDefault()
		pay.run().then(renewKey)
	}
	return (
		<form className="pay" onSubmit={submit}>
			{order.payments.at(-1)?.outcome === "failed" && (
				<p className="error">
					Your last payment was declined. You can try again.
				</p>
			)}
			<CardChoice card={card} onChoose={setCard} />
			<button type="submit" disabled={pay.pending}>
				Pay {formatMoney(order.totalMinor, order.currency)}
			</button>
			{pay.error && <p className="error">{pay.error}</p>}
		</form>
	)
}
