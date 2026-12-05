import type { ProductView } from "@orders/shared/views/ProductView.ts"
import type { useCart } from "../app/useCart.ts"
import { CartLines } from "./CartLines.tsx"
import { Checkout } from "./Checkout.tsx"
import { CouponField } from "./CouponField.tsx"

type Props = {
	email: string
	cart: ReturnType<typeof useCart>
	products: ProductView[]
}

/** The cart: nothing is held until the order is placed. */
export function CartPanel({ email, cart, products }: Props) {
	return (
		<aside className="card cart">
			<h2>Cart</h2>
			{cart.request.items.length === 0 ? (
				<p className="muted">Your cart is empty.</p>
			) : (
				<>
					<CartLines cart={cart} products={products} />
					<CouponField cart={cart} />
					<Checkout email={email} cart={cart} />
				</>
			)}
		</aside>
	)
}
