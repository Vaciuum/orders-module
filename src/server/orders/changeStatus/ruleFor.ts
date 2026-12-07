import type { PaymentStatus } from "../../db/schema/database.ts"
import { statusChanges } from "./statusChanges.ts"

/** The row for this change; a change not in the table is a bug, so it stops. */
export function ruleFor(from: PaymentStatus, to: PaymentStatus) {
	const rule = statusChanges.find((row) => row.from === from && row.to === to)
	if (!rule) throw new Error(`No changeStatus from ${from} to ${to}`)
	return rule
}
