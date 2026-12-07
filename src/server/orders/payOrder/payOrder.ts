import { settle } from "../common/settle/settle.ts"
import { charge } from "./charge.ts"

/** Simulated card payment: approved → paid, declined → stays unpaid and can be retried. */
export const payOrder = settle(charge)
