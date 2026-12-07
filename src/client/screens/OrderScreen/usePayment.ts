import { useState } from "react"
import type { OrderView } from "#shared/views/OrderView.ts"
import { api } from "../../api/api.ts"
import { useAction } from "../../api/useAction.ts"
import { useIntentKey } from "../../api/useIntentKey.ts"
import { testCards } from "./testCards.ts"

/** The card chosen and paying with it. The key is renewed after a clear decline or a change of card. A retry with
 * the same card after a network error reuses it, so the card can't be charged twice; a new card is a new attempt,
 * which the server refuses while the first is still in flight. */
export function usePayment(order: OrderView, onDone: () => void) {
	const [card, setCard] = useState(testCards.approved)
	const [key, renewKey] = useIntentKey()
	const pay = useAction(
		() =>
			api.payOrder({
				orderId: order.id,
				paymentMethod: card,
				idempotencyKey: key,
			}),
		(paid) => {
			if (paid.payments.at(-1)?.outcome === "failed") renewKey()
			onDone()
		},
	)
	const choose = (next: string) => {
		setCard(next)
		renewKey()
	}
	return { card, choose, pay }
}
