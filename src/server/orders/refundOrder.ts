import { refund } from "./refundOrder/refund.ts"
import { settle } from "./settle.ts"

/** Full refund of a paid order: stock and coupon come back. */
export const refundOrder = settle(refund)
