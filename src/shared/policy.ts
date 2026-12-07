/** Business rules the client and the server both check. */
export const policy = {
	/** The most of one product an order line may hold. It keeps stock and money far inside their ranges, so one
	 * huge order can't break a product for everyone. */
	maxQuantityPerLine: 99,
}
