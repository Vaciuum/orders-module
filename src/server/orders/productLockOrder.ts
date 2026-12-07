type Line = { productId: string }

/** The one order every job locks products in, so concurrent jobs queue instead of deadlocking. */
export const productLockOrder = (a: Line, b: Line) =>
	a.productId < b.productId ? -1 : 1
