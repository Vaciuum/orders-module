import { requiredEnv } from "#lib/requiredEnv.ts"
import { app } from "./api/app.ts"

const port = Number(requiredEnv("API_PORT"))
app.listen(port, () =>
	console.log(`API on http://localhost:${port}: REST /api, RPC /rpc`),
)
