import assert from "node:assert/strict"
import { test } from "node:test"
import { db } from "../../db/connection.ts"
import type { PaymentStatus } from "../../db/schema/database.ts"
import { given } from "../../testing/given.ts"
import { read } from "../../testing/read.ts"
import { useTestDatabase } from "../../testing/useTestDatabase.ts"
import { changeStatus } from "./changeStatus.ts"
import { statusChanges } from "./statusChanges.ts"

useTestDatabase()

const stateOf = async (orderId: string) => ({
	customer: await read.customer("cus_anna"),
	stock: await read.stock("prd_chair"),
	coupon: await read.couponHolder("TEN"),
	events: await db
		.selectFrom("orderEvents")
		.select("toStatus")
		.where("orderId", "=", orderId)
		.execute(),
	notifications: (await read.notifications()).length,
})

/** Walks the real status changes from "unpaid", where every order starts, to `status`. */
const reach = async (orderId: string, status: PaymentStatus): Promise<void> => {
	const step = statusChanges.find((row) => row.to === status)
	if (!step) return
	await reach(orderId, step.from)
	await changeStatus(db, orderId, step.from, status)
}

for (const { from, to } of statusChanges) {
	test(`${from} → ${to} run twice lands on the same end state`, async () => {
		const ten = {
			code: "TEN",
			expired: false,
			discountPercentage: 10,
			category: null,
		}
		await given.customer({ discountCoupons: [ten] })
		await given.product()
		const order = await given.order({ couponCode: "TEN" })
		await reach(order.id, from)
		await changeStatus(db, order.id, from, to)
		const once = await stateOf(order.id)
		await changeStatus(db, order.id, from, to)
		assert.deepEqual(await stateOf(order.id), once)
	})
}
