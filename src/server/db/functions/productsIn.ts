import type { Database } from "../Database.ts"

/** Every product that has a price in `currency`, at that price. */
export const productsIn = (db: Database, currency: string) =>
	db
		.selectFrom("products")
		.innerJoin("productPrices", "productPrices.productId", "products.id")
		.select([
			"id",
			"name",
			"shortDescription",
			"category",
			"inStock",
			"allowSellingWhenOutOfStock",
		])
		.select([
			"productPrices.currency",
			"productPrices.amountMinor as priceMinor",
		])
		.where("productPrices.currency", "=", currency)
		.orderBy("name")
		.execute()
