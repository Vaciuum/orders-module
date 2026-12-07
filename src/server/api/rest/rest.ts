import express from "express"
import { operations } from "../../operations.ts"
import { answerError } from "./answerError.ts"
import { inputOf } from "./inputOf.ts"
import { statusOf } from "./statusOf.ts"

/** One route per operation, read from the list: nobody writes a route by hand. A failure answers with its status and its error. */
export function rest() {
	const router = express.Router().use(express.json())
	for (const { method, path, call } of Object.values(operations)) {
		router[method](path, async (request, response) => {
			const answer = await call(inputOf(request))
			if (answer.ok) response.json(answer.value)
			else response.status(statusOf[answer.error.code]).json(answer.error)
		})
	}
	return router.use(answerError)
}
