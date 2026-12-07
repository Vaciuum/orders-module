import { policy } from "#shared/policy.ts"
import type { ProductView } from "#shared/views/ProductView.ts"
import type { useCart } from "../../state/useCart.ts"

type Props = { cart: ReturnType<typeof useCart>; products: ProductView[] }

export function CartLines({ cart, products }: Props) {
	const nameOf = (productId: string) =>
		products.find((product) => product.id === productId)?.name ?? productId
	return (
		<ul className="lines">
			{cart.request.items.map(({ productId, quantity }) => (
				<li key={productId}>
					<span>{nameOf(productId)}</span>
					<span className="stepper">
						<button
							type="button"
							aria-label="One less"
							onClick={() => cart.setQuantity(productId, quantity - 1)}
						>
							−
						</button>
						<output>{quantity}</output>
						<button
							type="button"
							aria-label="One more"
							disabled={quantity >= policy.maxQuantityPerLine}
							onClick={() => cart.setQuantity(productId, quantity + 1)}
						>
							+
						</button>
					</span>
				</li>
			))}
		</ul>
	)
}
