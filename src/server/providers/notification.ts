import { loadModules } from "@orders/lib/loadModules.ts"
import type { Sender } from "./Sender.ts"

/** Every sender in ./notification/, by channel name: adding SMS is dropping in `sms.ts`. */
export const senders = await loadModules<Sender>(
	new URL("./notification/", import.meta.url),
)
