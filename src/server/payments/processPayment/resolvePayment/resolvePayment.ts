import type { Selectable } from "kysely"
import { getByName } from "#lib/getByName/getByName.ts"
import { db } from "../../../db/connection.ts"
import type { Payments } from "../../../db/schema/database.ts"
import type { PaymentProvider } from "../../../providers/payments/contract.ts"
import type { PaymentAction } from "../PaymentAction.ts"
import { refund } from "../refund.ts"
import { applyAnswer } from "./applyAnswer.ts"

type Order = { id: string; totalMinor: number; currency: string }
type Payment = Selectable<Payments>
type Providers = Record<string, PaymentProvider>
type Answer = Awaited<ReturnType<PaymentProvider["charge"]>>

const stayPending = (error: unknown) => void console.error(error)

const ask = (
	s: PaymentAction,
	order: Order,
	payment: Payment,
	providers: Providers,
) =>
	s
		.call(getByName(providers, payment.provider), order, payment, db)
		.catch(stayPending)

/** Resolve a pending call: its answer (asked of the provider with no lock held, unless a webhook brought it)
 * → applied → any money to give back is resolved the same way. An error isn't a decline: the call stays pending. */
export async function resolvePayment(
	action: PaymentAction,
	order: Order,
	payment: Payment,
	providers: Providers,
	answer?: Answer,
) {
	const final = answer ?? (await ask(action, order, payment, providers))
	if (!final) return
	const giveBack = await applyAnswer(action, payment, final)
	if (giveBack) await resolvePayment(refund, order, giveBack, providers)
}
