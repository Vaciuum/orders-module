import { formatMoney } from "#lib/formatMoney/formatMoney.ts"
import { policy } from "#shared/policy.ts"
import type { ProductView } from "#shared/views/ProductView.ts"

type Props = {
	product: ProductView
	quantity: number
	onChange: (productId: string, quantity: number) => void
}

const availability = (product: ProductView) => {
	if (product.inStock > 0) return `${product.inStock} in stock`
	return product.allowSellingWhenOutOfStock ? "Made to order" : "Sold out"
}

export function ProductCard({ product, quantity, onChange }: Props) {
	const canAdd =
		quantity < policy.maxQuantityPerLine &&
		(product.allowSellingWhenOutOfStock || quantity < product.inStock)
	return (
		<article className="card product">
			<h2>{product.name}</h2>
			<p>{product.shortDescription}</p>
			<p className="price">
				{formatMoney(product.priceMinor, product.currency)}{" "}
				<small>excl. VAT</small>
			</p>
			<p className="muted">{availability(product)}</p>
			<button
				type="button"
				disabled={!canAdd}
				onClick={() => onChange(product.id, quantity + 1)}
			>
				{quantity ? `Add another (${quantity} in cart)` : "Add to cart"}
			</button>
		</article>
	)
}
