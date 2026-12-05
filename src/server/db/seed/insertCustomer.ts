import type { Kysely } from "kysely"
import type { z } from "zod"
import type { DB } from "../schema/database.ts"
import type { customerRecord } from "./customerRecord.ts"

const toBasisPoints = (percentage: number) => Math.round(percentage * 100)

/** Inserts a spec-shaped customer and their coupons; existing rows are kept. */
export async function insertCustomer(
	db: Kysely<DB>,
	{ discountCoupons, email, ...customer }: z.output<typeof customerRecord>,
) {
	const row = { ...customer, email: email.toLowerCase() }
	await db
		.insertInto("customers")
		.values(row)
		.onConflict((c) => c.doNothing())
		.execute()
	for (const { discountPercentage, ...coupon } of discountCoupons) {
		const discountBps = toBasisPoints(discountPercentage)
		await db
			.insertInto("coupons")
			.values({ ...coupon, discountBps, customerId: customer.id })
			.onConflict((c) => c.doNothing())
			.execute()
	}
}
