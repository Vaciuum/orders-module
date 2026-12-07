import express from "express"
import { rest } from "./rest/rest.ts"
import { rpc } from "./rpc/rpc.ts"
import { webhooks } from "./webhooks/webhooks.ts"

/** Three doors, all HTTP: REST under /api and RPC at /rpc for our client (the same operations), webhooks under /webhooks for providers. */
export const app = express()
	.post("/rpc", rpc())
	.use("/api", rest())
	.use("/webhooks", webhooks())
