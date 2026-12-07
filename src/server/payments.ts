import { payOrder } from "./payments/payOrder/payOrder.ts"
import { receivePaymentAnswer } from "./payments/receivePaymentAnswer/receivePaymentAnswer.ts"
import { refundOrder } from "./payments/refundOrder/refundOrder.ts"
import { retryPayments } from "./payments/retryPayments/retryPayments.ts"

/** Everything about money moving: pay, refund, re-send calls that got no clear answer, take a provider's later answer.
 * Each is a pipeline of named steps in ./payments/<name>/; all share processPayment: record → call the provider → apply. */
export const payments = {
	payOrder,
	refundOrder,
	retryPayments,
	receivePaymentAnswer,
}
