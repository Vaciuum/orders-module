import type { ErrorRequestHandler } from "express"
import { clientError } from "../clientError.ts"

/** Turns a failed operation into its HTTP status and the message the client may see. */
export const answerError: ErrorRequestHandler = (
	error,
	_request,
	response,
	_next,
) => {
	const visible = clientError(error)
	response
		.status(visible?.status ?? 500)
		.json({ error: visible?.message ?? "Something went wrong" })
}
