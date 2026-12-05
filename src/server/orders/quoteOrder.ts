import type { quoteInput } from "@orders/shared/schemas/quoteInput.ts"
import type { z } from "zod"
import { db } from "../db/connection.ts"
import { customerByEmail } from "../db/functions/customerByEmail.ts"
import { priceOrder } from "./priceOrder.ts"

/** Find the customer → price the order. Read-only: nothing is held. */
export async function quoteOrder(request: z.output<typeof quoteInput>) {
	const customer = await customerByEmail(db, request.email)
	return priceOrder(db, customer, request)
}
