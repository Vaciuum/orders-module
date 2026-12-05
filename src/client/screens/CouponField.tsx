import { type FormEvent, useState } from "react"
import type { useCart } from "../app/useCart.ts"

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
			<button type="submit">
				{cart.couponCode && cart.couponCode === code ? "Applied" : "Apply"}
			</button>
		</form>
	)
}
