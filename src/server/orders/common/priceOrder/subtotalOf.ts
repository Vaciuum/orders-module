type Line = { unitPriceMinor: number; quantity: number }

/** Σ price × quantity: exact, no rounding. */
export const subtotalOf = (lines: Line[]) =>
	lines.reduce((sum, line) => sum + line.unitPriceMinor * line.quantity, 0)
