import type { createOrderInput } from "@orders/shared/schemas/createOrderInput.ts"
import type { z } from "zod"
import { db } from "../db/connection.ts"
import type { Database } from "../db/Database.ts"
import { customerByEmail } from "../db/functions/customerByEmail.ts"
import { grabStock } from "./createOrder/grabStock.ts"
import { holdCoupon } from "./createOrder/holdCoupon.ts"
import { replayIfSeen } from "./createOrder/replayIfSeen.ts"
import { saveOrder } from "./createOrder/saveOrder.ts"
import { priceOrder } from "./priceOrder.ts"
import { viewOrder } from "./viewOrder.ts"

type Request = z.output<typeof createOrderInput>
type Customer = Awaited<ReturnType<typeof customerByEmail>>

const placeOrder = async (
	trx: Database,
	customer: Customer,
	request: Request,
) => {
	const quote = await priceOrder(trx, customer, request)
	const orderId = await saveOrder(
		trx,
		customer.id,
		quote,
		request.idempotencyKey,
	)
	await grabStock(trx, quote.lines)
	await holdCoupon(trx, customer.id, quote.couponCode, orderId)
	return orderId
}

/** Lock the customer → replay a key already seen, or price, save, take stock and hold the coupon. One commit. */
export async function createOrder(request: Request) {
	const orderId = await db.transaction().execute(async (trx) => {
		const customer = await customerByEmail(trx, request.email, { lock: true })
		return (
			(await replayIfSeen(trx, customer.id, request.idempotencyKey)) ??
			placeOrder(trx, customer, request)
		)
	})
	return viewOrder(db, orderId)
}
