import type { Selectable } from "kysely"
import { applyRate } from "#lib/applyRate/applyRate.ts"
import type { Database } from "../../../db/Database.ts"
import type { Coupons } from "../../../db/schema/database.ts"
import { Refusal } from "../Refusal.ts"
import { subtotalOf } from "./subtotalOf.ts"

type Line = {
	category: string | null
	unitPriceMinor: number
	quantity: number
}

const noCoupon = { couponCode: null, discountBps: null, discountMinor: 0 }

const usable = (code: string, coupon?: Selectable<Coupons>) => {
	if (!coupon) throw new Refusal({ code: "COUPON_NOT_YOURS", coupon: code })
	if (coupon.expired)
		throw new Refusal({ code: "COUPON_EXPIRED", coupon: code })
	if (coupon.orderId) throw new Refusal({ code: "COUPON_IN_USE", coupon: code })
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
	const { category } = coupon
	const covered = lines.filter(
		(line) => category === null || line.category === category,
	)
	if (category !== null && covered.length === 0)
		throw new Refusal({ code: "COUPON_WRONG_CATEGORY", coupon: code, category })
	const discountMinor = applyRate(subtotalOf(covered), coupon.discountBps)
	return { couponCode: code, discountBps: coupon.discountBps, discountMinor }
}
