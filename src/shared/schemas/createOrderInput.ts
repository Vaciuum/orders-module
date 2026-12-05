import { idempotencyKey } from "./idempotencyKey.ts"
import { quoteInput } from "./quoteInput.ts"

export const createOrderInput = quoteInput.extend({ idempotencyKey })
