import type { Database } from "../../db/Database.ts"
import { productLockOrder } from "../productLockOrder.ts"
import { Refusal } from "../Refusal.ts"

type Line = { productId: string; productName: string; quantity: number }

/** Checks and takes stock in one statement per product; one short line refuses the whole order. */
export async function grabStock(db: Database, lines: Line[]) {
	for (const line of lines.toSorted(productLockOrder)) {
		const taken = await db
			.updateTable("products")
			.set("inStock", (eb) => eb("inStock", "-", line.quantity))
			.where("id", "=", line.productId)
			.where((eb) =>
				eb.or([
					eb("inStock", ">=", line.quantity),
					eb("allowSellingWhenOutOfStock", "=", true),
				]),
			)
			.executeTakeFirst()
		if (taken.numUpdatedRows === 0n)
			throw new Refusal({ code: "SOLD_OUT", product: line.productName })
	}
}
