import type { ErrorRequestHandler } from "express"
import type { ApiError } from "#shared/answer/ApiError.ts"
import { statusOf } from "./statusOf.ts"

const badBody: ApiError = { code: "INVALID_INPUT", fields: ["body"] }
const unexpected: ApiError = { code: "UNEXPECTED" }

/** The HTTP layer marks a body it can't read (not JSON, too large) with a 4xx status: the client's fault. */
const isBadBody = (error: unknown) =>
	error instanceof Error &&
	"status" in error &&
	typeof error.status === "number" &&
	error.status < 500

/** For a failure before any operation runs: a body that can't be read is the client's input; anything else is
 * logged and answered with no detail. */
export const answerError: ErrorRequestHandler = (
	error,
	_request,
	response,
	_next,
) => {
	if (isBadBody(error))
		return void response.status(statusOf.INVALID_INPUT).json(badBody)
	console.error(error)
	response.status(statusOf.UNEXPECTED).json(unexpected)
}
