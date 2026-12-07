import { useCallback } from "react"
import { api } from "../../api/api.ts"
import { useAction } from "../../api/useAction.ts"
import { useLoad } from "../../api/useLoad.ts"
import type { useCart } from "../../state/useCart.ts"
import { Totals } from "../common/Totals.tsx"

type Props = { email: string; cart: ReturnType<typeof useCart> }

/** The exact total before anything is held, then one click places the order. */
export function Checkout({ email, cart }: Props) {
	const { request, intentKey } = cart
	const quote = useLoad(
		useCallback(() => api.quoteOrder({ email, ...request }), [email, request]),
	)
	const place = useAction(
		() => api.createOrder({ email, ...request, idempotencyKey: intentKey }),
		(order) => {
			cart.clear()
			location.hash = `#/orders/${order.id}`
		},
	)
	return (
		<>
			{quote.error && <p className="error">{quote.error}</p>}
			{quote.data && <Totals quote={quote.data} />}
			<button
				type="button"
				disabled={!quote.data || place.pending}
				onClick={place.run}
			>
				Place order
			</button>
			{place.error && <p className="error">{place.error}</p>}
		</>
	)
}
