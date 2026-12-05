import { policy } from "../../policy.ts"
import { Refusal } from "../../Refusal.ts"

/** The standard VAT rate in force at `at`; a country without one is a country we don't deliver to. */
export function vatRateFor(country: string, at: Date) {
	const rate = policy.vatRates[country]?.findLast(
		(rate) => Date.parse(rate.from) <= at.getTime(),
	)
	if (!rate) throw new Refusal(`We don't deliver to ${country}`)
	return rate.basisPoints
}
