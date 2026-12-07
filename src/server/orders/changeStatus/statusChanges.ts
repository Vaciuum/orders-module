import type { Database } from "../../db/Database.ts"
import type { PaymentStatus } from "../../db/schema/database.ts"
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

/** Giving up an unpaid order, whether its deadline passed or the customer cancelled: everything it held goes back. */
const giveUp = [
	adjustCounter("abandonedOrdersCount", 1),
	releaseStock,
	releaseCoupon,
]

/** Every allowed status change. A new status is a new row here. */
export const statusChanges: Transition[] = [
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
		effects: giveUp,
		notify: [],
	},
	{
		from: "unpaid",
		to: "cancelled",
		action: "cancel",
		effects: giveUp,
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
		notify: ["email"],
	},
]
