import { formatMoney } from "#lib/formatMoney/formatMoney.ts"
import type { Quote } from "#shared/views/Quote.ts"

/** Lines, discount, VAT and total: the same view for a cart's quote and a placed order. */
export function Totals({ quote }: { quote: Quote }) {
	const show = (minor: number) => formatMoney(minor, quote.currency)
	return (
		<dl className="totals">
			{quote.lines.map((line) => (
				<div key={line.productId}>
					<dt>
						{line.quantity} × {line.productName}
					</dt>
					<dd>{show(line.unitPriceMinor * line.quantity)}</dd>
				</div>
			))}
			<div className="rule">
				<dt>Subtotal</dt>
				<dd>{show(quote.subtotalMinor)}</dd>
			</div>
			{quote.couponCode && (
				<div>
					<dt>
						Coupon {quote.couponCode} ({Number(quote.discountBps) / 100}%)
					</dt>
					<dd>-{show(quote.discountMinor)}</dd>
				</div>
			)}
			<div>
				<dt>
					VAT {quote.vatRateBps / 100}% ({quote.deliveryCountry})
				</dt>
				<dd>{show(quote.vatMinor)}</dd>
			</div>
			<div className="total">
				<dt>Total</dt>
				<dd>{show(quote.totalMinor)}</dd>
			</div>
		</dl>
	)
}
