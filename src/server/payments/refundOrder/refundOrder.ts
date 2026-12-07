import { processPayment } from "../processPayment/processPayment.ts"
import { refund } from "../processPayment/refund.ts"

/** Full refund of a paid order: stock and coupon come back. */
export const refundOrder = processPayment(refund)
