import type { AddressInfo } from "node:net"
import { after, before } from "node:test"
import { httpRemote } from "@e280/renraku"
import type { OrdersApi } from "#shared/api.ts"
import { app } from "../api/app.ts"

const postJson = (body?: object | string) =>
	body === undefined
		? undefined
		: {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: typeof body === "string" ? body : JSON.stringify(body),
			}

/** Starts the API on a free port for this test file; `rest` and `remote` reach its two doors. */
export function useDoors() {
	const server = app.listen(0)
	const base = () =>
		`http://localhost:${(server.address() as AddressInfo).port}`
	before(() => new Promise((ready) => server.once("listening", ready)))
	after(() => server.close())
	return {
		rest: (path: string, body?: object | string) =>
			fetch(`${base()}/api${path}`, postJson(body)),
		webhook: (path: string, body: object) =>
			fetch(`${base()}/webhooks${path}`, postJson(body)),
		remote: () => httpRemote<OrdersApi>(`${base()}/rpc`, { timeout: Infinity }),
	}
}
