import { makeEndpoint } from "@e280/renraku"
import { httpListener } from "@e280/renraku/node"
import { operations } from "../operations.ts"
import { exposing } from "./rpc/exposing.ts"

/** The same operations as typed functions over renraku, read from the same list. */
export function rpc() {
	const entries = Object.entries(operations).map(([name, { call }]) => [
		name,
		exposing(call),
	])
	return httpListener(makeEndpoint(Object.fromEntries(entries)))
}
