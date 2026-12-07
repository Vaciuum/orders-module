import { statusChanges } from "./statusChanges.ts"

/** What the customer can do with an order in this status, read from the table of status changes. */
export const actionsFor = (status: string) =>
	statusChanges.flatMap((row) =>
		row.from === status && row.action ? [row.action] : [],
	)
