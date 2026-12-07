import type { ErrorRequestHandler } from "express"
import type { ApiError } from "#shared/answer/ApiError.ts"

const unexpected: ApiError = { code: "UNEXPECTED" }

/** For a failure before any operation runs, like a body that isn't JSON: logged, and answered with no detail. */
export const answerError: ErrorRequestHandler = (
	error,
	_request,
	response,
	_next,
) => {
	console.error(error)
	response.status(500).json(unexpected)
}
