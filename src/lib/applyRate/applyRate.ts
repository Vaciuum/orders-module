const wholeInBasisPoints = 10_000

/** `basisPoints` of `minor` units, rounded half up: 2_300 of 50 is 11.5, so 12. */
export const applyRate = (minor: number, basisPoints: number) =>
	Math.floor(
		(minor * basisPoints + wholeInBasisPoints / 2) / wholeInBasisPoints,
	)
