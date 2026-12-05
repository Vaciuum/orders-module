import { httpRemote } from "@e280/renraku"
import type { OrdersApi } from "@orders/shared/api.ts"

/** The server's operations as typed functions. No timeout: a request waits for its answer. */
export const api = httpRemote<OrdersApi>("/rpc", { timeout: Infinity })
