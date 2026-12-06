import express, { type ErrorRequestHandler } from "express"
import { operations } from "../operations.ts"
import { clientError } from "./clientError.ts"

const answerError: ErrorRequestHandler = (error, _request, response, _next) => {
	const visible = clientError(error)
	response
		.status(visible?.status ?? 500)
		.json({ error: visible?.message ?? "Something went wrong" })
}

/** One route per operation, read from the list: nobody writes a route by hand. */
export function rest() {
	const router = express.Router().use(express.json())
	for (const { method, path, call } of Object.values(operations)) {
		router[method](path, async (request, response) => {
			response.json(
				await call({ ...request.query, ...request.body, ...request.params }),
			)
		})
	}
	return router.use(answerError)
}
