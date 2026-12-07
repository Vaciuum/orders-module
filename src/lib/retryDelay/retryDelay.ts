/** How long to wait before the next try: `firstMs`, doubling with each failed attempt, never past `longestMs`. */
export const retryDelay = (
	attempts: number,
	firstMs: number,
	longestMs = Number.POSITIVE_INFINITY,
) => Math.min(firstMs * 2 ** attempts, longestMs)
