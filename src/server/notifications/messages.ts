import { loadEveryFileIn } from "#lib/loadEveryFileIn/loadEveryFileIn.ts"
import type { OrderView } from "#shared/views/OrderView.ts"

type Message = (order: OrderView) => { subject: string; body: string }

/** Every message in ./messages/, by the status it is sent for (the file name): a new email is a new file. */
export const messages = await loadEveryFileIn<Message>(
	new URL("./messages/", import.meta.url),
)
