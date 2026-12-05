import type { Kysely } from "kysely"
import type { z } from "zod"
import type { DB } from "../schema/database.ts"
import type { productRecord } from "./productRecord.ts"

/** `gbpMinor` → `GBP`: a new currency key needs no code change. */
const currencyOf = (key: string) => key.replace(/Minor$/, "").toUpperCase()

/** Inserts a spec-shaped product, one price row per currency; existing rows are kept. */
export async function insertProduct(
	db: Kysely<DB>,
	{ priceList, ...product }: z.output<typeof productRecord>,
) {
	await db
		.insertInto("products")
		.values(product)
		.onConflict((c) => c.doNothing())
		.execute()
	for (const [key, amountMinor] of Object.entries(priceList)) {
		const price = {
			productId: product.id,
			currency: currencyOf(key),
			amountMinor,
		}
		await db
			.insertInto("productPrices")
			.values(price)
			.onConflict((c) => c.doNothing())
			.execute()
	}
}
