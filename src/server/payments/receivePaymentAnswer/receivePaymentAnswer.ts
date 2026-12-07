import { db } from "../../db/connection.ts"
import { orderAmount } from "../../db/functions/orderAmount.ts"
import type { PaymentProvider } from "../../providers/payments/contract.ts"
import { paymentProviders } from "../../providers/payments/installed.ts"
import { paymentActions } from "../processPayment/paymentActions.ts"
import { resolvePayment } from "../processPayment/resolvePayment/resolvePayment.ts"
import { paymentByReference } from "./paymentByReference.ts"

type FinalAnswer = NonNullable<ReturnType<PaymentProvider["parseWebhook"]>>

/** A provider's late final answer → the call it names → resolved like any other answer; a repeat changes nothing.
 * False if the reference isn't ours. */
export async function receivePaymentAnswer(
	provider: string,
	answer: FinalAnswer,
	providers = paymentProviders,
) {
	const payment = await paymentByReference(db, provider, answer.reference)
	if (!payment) return false
	const order = await orderAmount(db, payment.orderId)
	const action = paymentActions[payment.kind]
	await resolvePayment(action, order, payment, providers, answer)
	return true
}
