import { loadEveryFileIn } from "#lib/loadEveryFileIn/loadEveryFileIn.ts"
import type { Sender } from "./contract.ts"

/** Every sender in ./plugins/, by channel name (the file name): adding SMS is dropping in `sms.ts`. */
export const senders = await loadEveryFileIn<Sender>(
	new URL("./plugins/", import.meta.url),
)
