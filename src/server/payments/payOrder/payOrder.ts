import { charge } from "../processPayment/charge.ts"
import { processPayment } from "../processPayment/processPayment.ts"

/** Pay with a card: approved → paid; declined → stays unpaid and can be retried; no answer yet → pending. */
export const payOrder = processPayment(charge)
