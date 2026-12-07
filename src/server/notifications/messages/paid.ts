import { formatMoney } from "#lib/formatMoney/formatMoney.ts"
import type { OrderView } from "#shared/views/OrderView.ts"
import { policy } from "../../policy.ts"

/** Sent when an order is paid (the file name is the status): the confirmation email, every line, the discount, VAT and the total paid. */
export function orderConfirmation(order: OrderView) {
	const money = (minor: number) =>
		formatMoney(minor, order.currency, policy.messageLocale)
	const lines = order.lines.map(
		(line) =>
			`${line.quantity} × ${line.productName}  ${money(line.unitPriceMinor * line.quantity)}`,
	)
	const discount = order.couponCode
		? [`Discount (${order.couponCode})  -${money(order.discountMinor)}`]
		: []
	const body = [
		`Thank you for your order ${order.id}.`,
		"",
		...lines,
		"",
		`Subtotal  ${money(order.subtotalMinor)}`,
		...discount,
		`VAT ${order.vatRateBps / 100}%  ${money(order.vatMinor)}`,
		`Total paid  ${money(order.totalMinor)}`,
	]
	return { subject: `Your order is confirmed`, body: body.join("\n") }
}
