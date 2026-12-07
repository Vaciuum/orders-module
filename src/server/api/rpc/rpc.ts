import { makeEndpoint } from "@e280/renraku"
import { httpListener } from "@e280/renraku/node"
import { operations } from "../../operations.ts"

/** The same operations as typed functions over renraku, read from the same list. Each answers, so nothing is thrown across the wire. */
export function rpc() {
	const entries = Object.entries(operations).map(([name, { call }]) => [
		name,
		call,
	])
	return httpListener(makeEndpoint(Object.fromEntries(entries)))
}
