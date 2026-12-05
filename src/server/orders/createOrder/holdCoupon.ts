import type { Database } from "../../db/Database.ts"
import { Refusal } from "../../Refusal.ts"

/** Points the coupon at the order, only if it is still free. */
export async function holdCoupon(
	db: Database,
	customerId: string,
	code: string | null,
	orderId: string,
) {
	if (code === null) return
	const held = await db
		.updateTable("coupons")
		.set({ orderId })
		.where("customerId", "=", customerId)
		.where("code", "=", code)
		.where("orderId", "is", null)
		.executeTakeFirst()
	if (held.numUpdatedRows === 0n)
		throw new Refusal(`Coupon ${code} is already used by another order`)
}
