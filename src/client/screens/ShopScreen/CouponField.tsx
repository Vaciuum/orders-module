import { type FormEvent, useState } from "react"
import type { useCart } from "../../state/useCart.ts"

/** The coupon to quote with; the totals show whether it applies. */
export function CouponField({ cart }: { cart: ReturnType<typeof useCart> }) {
	const [code, setCode] = useState(cart.couponCode)
	const apply = (event: FormEvent) => {
		event.preventDefault()
		cart.setCouponCode(code.trim())
	}
	return (
		<form className="coupon" onSubmit={apply}>
			<input
				placeholder="Coupon code"
				value={code}
				onChange={(event) => setCode(event.target.value)}
			/>
			<button type="submit">Apply</button>
		</form>
	)
}
