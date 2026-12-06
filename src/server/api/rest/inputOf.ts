import type { Request } from "express"

/** One input from the whole request; the path's own values (the order in the URL) win. */
export const inputOf = (request: Request) => ({
	...request.query,
	...request.body,
	...request.params,
})
