import { ExposedError } from "@e280/renraku"
import { clientError } from "../clientError.ts"

type Call = (input: unknown) => Promise<unknown>

/** Wraps an operation so only the errors a client may see cross the wire. */
export const exposing = (call: Call) => async (input: unknown) => {
	try {
		return await call(input)
	} catch (error) {
		const visible = clientError(error)
		throw visible ? new ExposedError(visible.message) : error
	}
}
