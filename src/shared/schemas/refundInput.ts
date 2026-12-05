import { idempotencyKey } from "./idempotencyKey.ts"
import { orderInput } from "./orderInput.ts"

export const refundInput = orderInput.extend({ idempotencyKey })
