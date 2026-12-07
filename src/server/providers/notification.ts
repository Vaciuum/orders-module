import { loadEveryFileIn } from "#lib/loadEveryFileIn/loadEveryFileIn.ts"
import type { Sender } from "./Sender.ts"

/** Every sender in ./notification/, by channel name: adding SMS is dropping in `sms.ts`. */
export const senders = await loadEveryFileIn<Sender>(
	new URL("./notification/", import.meta.url),
)
