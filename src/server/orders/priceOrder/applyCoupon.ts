import { percentOf } from "@orders/lib/percentOf.ts"
import type { Selectable } from "kysely"
import type { Database } from "../../db/Database.ts"
import type { Coupons } from "../../db/schema/database.ts"
import { Refusal } from "../../Refusal.ts"
import { subtotalOf } from "./subtotalOf.ts"

type Line = {
	category: string | null
	unitPriceMinor: number
	quantity: number
}

const noCoupon = { couponCode: null, discountBps: null, discountMinor: 0 }

const usable = (code: string, coupon?: Selectable<Coupons>) => {
	if (!coupon) throw new Refusal(`Coupon ${code} is not one of yours`)
	if (coupon.expired) throw new Refusal(`Coupon ${code} has expired`)
	if (coupon.orderId)
		throw new Refusal(`Coupon ${code} is already used by another order`)
	return coupon
}

/** The customer's own, unexpired, free coupon, discounting only the lines it covers. */
export async function applyCoupon(
	db: Database,
	customerId: string,
	code: string | undefined,
	lines: Line[],
) {
	if (code === undefined) return noCoupon
	const coupon = usable(
		code,
		await db
			.selectFrom("coupons")
			.selectAll()
			.where("customerId", "=", customerId)
			.where("code", "=", code)
			.executeTakeFirst(),
	)
	const covered = lines.filter(
		(line) => coupon.category === null || line.category === coupon.category,
	)
	if (covered.length === 0)
		throw new Refusal(`Coupon ${code} only applies to ${coupon.category}`)
	const discountMinor = percentOf(subtotalOf(covered), coupon.discountBps)
	return { couponCode: code, discountBps: coupon.discountBps, discountMinor }
}
