/** What went wrong, for the customer: renraku prefixes remote errors with their kind. */
export const reason = (error: unknown) =>
	error instanceof Error ? error.message.replace(/^\w+: /, "") : String(error)
