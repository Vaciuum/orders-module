import { db } from "../db/connection.ts"

/** Reads the stored state a test asserts on. */
export const read = {
	stock: async (productId: string) =>
		(
			await db
				.selectFrom("products")
				.select("inStock")
				.where("id", "=", productId)
				.executeTakeFirstOrThrow()
		).inStock,
	customer: (customerId: string) =>
		db
			.selectFrom("customers")
			.selectAll()
			.where("id", "=", customerId)
			.executeTakeFirstOrThrow(),
	couponHolder: async (code: string) =>
		(
			await db
				.selectFrom("coupons")
				.select("orderId")
				.where("code", "=", code)
				.executeTakeFirstOrThrow()
		).orderId,
	orderCount: async () =>
		(
			await db
				.selectFrom("orders")
				.select((e) => e.fn.countAll<number>().as("n"))
				.executeTakeFirstOrThrow()
		).n,
	notifications: () => db.selectFrom("notifications").selectAll().execute(),
}
