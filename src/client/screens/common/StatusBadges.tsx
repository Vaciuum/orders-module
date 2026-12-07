type Props = { orderStatus: string; paymentStatus: string }

/** Order status and payment status, side by side: the spec asks for both. */
export function StatusBadges({ orderStatus, paymentStatus }: Props) {
	return (
		<span className="badges">
			<span className={`badge ${orderStatus}`}>Order: {orderStatus}</span>
			<span className={`badge ${paymentStatus}`}>Payment: {paymentStatus}</span>
		</span>
	)
}
