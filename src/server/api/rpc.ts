import { ExposedError, makeEndpoint } from "@e280/renraku"
import { httpListener } from "@e280/renraku/node"
import { operations } from "../operations.ts"
import { clientError } from "./clientError.ts"

type Call = (input: unknown) => Promise<unknown>

const exposing = (call: Call) => async (input: unknown) => {
	try {
		return await call(input)
	} catch (error) {
		const visible = clientError(error)
		throw visible ? new ExposedError(visible.message) : error
	}
}

/** The same operations as typed functions over renraku; only user-facing errors cross. */
export function rpc() {
	const entries = Object.entries(operations).map(([name, { call }]) => [
		name,
		exposing(call),
	])
	return httpListener(makeEndpoint(Object.fromEntries(entries)))
}
