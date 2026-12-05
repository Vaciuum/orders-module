import type { Database } from "../db/Database.ts"
import { orderOrRefuse } from "./orderOrRefuse.ts"
import { readOrder } from "./viewOrder/readOrder.ts"
import { toOrderView } from "./viewOrder/toOrderView.ts"

/** Read the order → shape it for the customer. */
export async function viewOrder(db: Database, orderId: string) {
	return toOrderView(orderOrRefuse(await readOrder(db, orderId), orderId))
}
