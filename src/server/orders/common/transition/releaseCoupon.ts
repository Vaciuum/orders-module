import type { Database } from "../../../db/Database.ts"

/** Frees the coupon the order held, if it held one. */
export const releaseCoupon = (db: Database, orderId: string) =>
	db
		.updateTable("coupons")
		.set({ orderId: null })
		.where("orderId", "=", orderId)
		.execute()
