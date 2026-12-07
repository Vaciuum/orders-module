import type { ApiError } from "#shared/answer/ApiError.ts"

type Refused = Exclude<ApiError, { code: "INVALID_INPUT" | "UNEXPECTED" }>

/** A request the business says no to: its code and details travel to the client, which words them. */
export class Refusal extends Error {
	name = "Refusal"
	readonly apiError: Refused
	constructor(apiError: Refused) {
		super(apiError.code)
		this.apiError = apiError
	}
}
