import { charge } from "./payOrder/charge.ts"
import { settle } from "./settle.ts"

/** Simulated card payment: approved → paid, declined → stays unpaid and can be retried. */
export const payOrder = settle(charge)
