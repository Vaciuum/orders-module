import { z } from "zod"
import { idempotencyKey } from "./idempotencyKey.ts"
import { orderInput } from "./orderInput.ts"

/** The payment method decides the outcome, as test cards do with real providers. */
export const payInput = orderInput.extend({
	paymentMethod: z.string().min(1),
	idempotencyKey,
})
