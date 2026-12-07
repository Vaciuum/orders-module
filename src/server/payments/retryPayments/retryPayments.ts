import { runUntilEmpty } from "#lib/runUntilEmpty/runUntilEmpty.ts"
import type { PaymentProvider } from "../../providers/payments/contract.ts"
import { paymentProviders } from "../../providers/payments/installed.ts"
import { paymentActions } from "../processPayment/paymentActions.ts"
import { resolvePayment } from "../processPayment/resolvePayment/resolvePayment.ts"
import { claimDuePayment } from "./claimDuePayment.ts"

type Providers = Record<string, PaymentProvider>

const retryNext = async (providers: Providers) => {
	const due = await claimDuePayment()
	if (!due) return false
	const action = paymentActions[due.payment.kind]
	await resolvePayment(action, due.order, due.payment, providers)
	return true
}

/** Claim each due pending call → re-send it with its own key (definitive even if the provider never saw the first) → apply the answer. Returns how many. */
export const retryPayments = (providers: Providers = paymentProviders) =>
	runUntilEmpty(() => retryNext(providers))
