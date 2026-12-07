import type { Database } from "../../db/Database.ts"
import { Refusal } from "../Refusal.ts"

type Item = { productId: string; quantity: number }

const pricesIn = (db: Database, currency: string, productIds: string[]) =>
	db
		.selectFrom("products")
		.leftJoin("productPrices", (join) =>
			join
				.onRef("productPrices.productId", "=", "products.id")
				.on("productPrices.currency", "=", currency),
		)
		.select([
			"products.id as productId",
			"products.name as productName",
			"products.category",
		])
		.select("productPrices.amountMinor as unitPriceMinor")
		.where("products.id", "in", productIds)
		.execute()

/** Each item at its price in `currency`; an unknown product, or one with no price there, is refused. */
export async function priceItems(
	db: Database,
	currency: string,
	items: Item[],
) {
	const prices = await pricesIn(
		db,
		currency,
		items.map((item) => item.productId),
	)
	return items.map(({ productId, quantity }) => {
		const product = prices.find((row) => row.productId === productId)
		if (!product) throw new Refusal({ code: "UNKNOWN_PRODUCT", productId })
		const { unitPriceMinor } = product
		if (unitPriceMinor === null)
			throw new Refusal({ code: "NOT_SOLD_IN_CURRENCY", productId, currency })
		return { ...product, unitPriceMinor, quantity }
	})
}
