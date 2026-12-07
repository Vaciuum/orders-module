import type { PaymentStatus } from "../../../db/schema/database.ts"
import { transitions } from "./transitions.ts"

/** The row for this change; a change not in the table is a bug, so it stops. */
export function ruleFor(from: PaymentStatus, to: PaymentStatus) {
	const rule = transitions.find((row) => row.from === from && row.to === to)
	if (!rule) throw new Error(`No transition from ${from} to ${to}`)
	return rule
}
