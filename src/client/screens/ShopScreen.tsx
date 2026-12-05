import { useCallback } from "react"
import { api } from "../api.ts"
import type { ScreenProps } from "../app/ScreenProps.ts"
import { useCart } from "../app/useCart.ts"
import { useLoad } from "../app/useLoad.ts"
import { CartPanel } from "./CartPanel.tsx"
import { ProductCard } from "./ProductCard.tsx"

/** Products priced in the customer's currency, beside their cart. */
export function ShopScreen({ email }: ScreenProps) {
	const products = useLoad(
		useCallback(() => api.listProducts({ email }), [email]),
	)
	const cart = useCart(email)
	return (
		<div className="shop">
			<section>
				<h1>Products</h1>
				{products.error && <p className="error">{products.error}</p>}
				<div className="grid">
					{products.data?.map((product) => (
						<ProductCard
							key={product.id}
							product={product}
							quantity={cart.items[product.id] ?? 0}
							onChange={cart.setQuantity}
						/>
					))}
				</div>
			</section>
			<CartPanel email={email} cart={cart} products={products.data ?? []} />
		</div>
	)
}
