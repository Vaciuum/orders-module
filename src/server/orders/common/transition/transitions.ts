import type { Database } from "../../../db/Database.ts"
import type { PaymentStatus } from "../../../db/schema/database.ts"
import { adjustCounter } from "./adjustCounter.ts"
import { releaseCoupon } from "./releaseCoupon.ts"
import { releaseStock } from "./releaseStock.ts"

type Transition = {
	from: PaymentStatus
	to: PaymentStatus
	/** What the customer calls it; empty when only the system makes the change. */
	action: string | null
	/** Run in order: customer counter first, then products, then coupon. */
	effects: ((db: Database, orderId: string) => Promise<unknown>)[]
	notify: string[]
}

/** Every allowed status change. A new status ("cancelled") is a new row here. */
export const transitions: Transition[] = [
	{
		from: "unpaid",
		to: "paid",
		action: "pay",
		effects: [adjustCounter("completedOrdersCount", 1)],
		notify: ["email"],
	},
	{
		from: "unpaid",
		to: "expired",
		action: null,
		effects: [
			adjustCounter("abandonedOrdersCount", 1),
			releaseStock,
			releaseCoupon,
		],
		notify: [],
	},
	{
		from: "paid",
		to: "refunded",
		action: "refund",
		effects: [
			adjustCounter("completedOrdersCount", -1),
			releaseStock,
			releaseCoupon,
		],
		notify: [],
	},
]
