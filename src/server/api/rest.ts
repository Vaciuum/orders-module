import express from "express"
import { operations } from "../operations.ts"
import { answerError } from "./rest/answerError.ts"
import { inputOf } from "./rest/inputOf.ts"

/** One route per operation, read from the list: nobody writes a route by hand. */
export function rest() {
	const router = express.Router().use(express.json())
	for (const { method, path, call } of Object.values(operations)) {
		router[method](path, async (request, response) => {
			response.json(await call(inputOf(request)))
		})
	}
	return router.use(answerError)
}
