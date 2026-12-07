import express from "express"
import { rest } from "./rest/rest.ts"
import { rpc } from "./rpc/rpc.ts"

/** Two doors to the same operations: REST under /api, RPC at /rpc. */
export const app = express().post("/rpc", rpc()).use("/api", rest())
