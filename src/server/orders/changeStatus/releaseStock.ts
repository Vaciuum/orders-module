import type { Database } from "../../db/Database.ts"
import { productLockOrder } from "../productLockOrder.ts"

/** Gives the order's stock back, product by product in id order. */
export async function releaseStock(db: Database, orderId: string) {
	const lines = await db
		.selectFrom("orderLines")
		.select(["productId", "quantity"])
		.where("orderId", "=", orderId)
		.execute()
	for (const line of lines.toSorted(productLockOrder)) {
		await db
			.updateTable("products")
			.set("inStock", (eb) => eb("inStock", "+", line.quantity))
			.where("id", "=", line.productId)
			.execute()
	}
}
