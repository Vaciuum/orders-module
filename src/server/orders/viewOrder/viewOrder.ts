import type { Database } from "../../db/Database.ts"
import { requireOrder } from "../requireOrder.ts"
import { readOrder } from "./readOrder.ts"
import { toOrderView } from "./toOrderView.ts"

/** Read the order → shape it for the customer. */
export async function viewOrder(db: Database, orderId: string) {
	return toOrderView(requireOrder(await readOrder(db, orderId), orderId))
}
