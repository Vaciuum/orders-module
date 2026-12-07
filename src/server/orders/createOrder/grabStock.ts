import type { Database } from "../../db/Database.ts"
import { byProductId } from "../common/byProductId.ts"
import { Refusal } from "../common/Refusal.ts"

type Line = { productId: string; productName: string; quantity: number }

/** Checks and takes stock in one statement per product; one short line refuses the whole order. */
export async function grabStock(db: Database, lines: Line[]) {
	for (const line of lines.toSorted(byProductId)) {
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
