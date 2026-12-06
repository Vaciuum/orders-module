import express from "express"
import { rest } from "./rest.ts"
import { rpc } from "./rpc.ts"

/** Two doors to the same operations: REST under /api, RPC at /rpc. */
export const app = express().post("/rpc", rpc()).use("/api", rest())
