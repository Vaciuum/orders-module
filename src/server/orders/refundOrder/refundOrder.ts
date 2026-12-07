import { settle } from "../common/settle/settle.ts"
import { refund } from "./refund.ts"

/** Full refund of a paid order: stock and coupon come back. */
export const refundOrder = settle(refund)
