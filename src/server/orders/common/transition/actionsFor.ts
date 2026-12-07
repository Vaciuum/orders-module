import { transitions } from "./transitions.ts"

/** What the customer can do with an order in this status, read from the transitions table. */
export const actionsFor = (status: string) =>
	transitions.flatMap((row) =>
		row.from === status && row.action ? [row.action] : [],
	)
