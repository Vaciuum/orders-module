import { randomUUID } from "node:crypto"
import type { OrderView } from "#shared/views/OrderView.ts"
import { payments } from "../payments.ts"
import type { cashier } from "./cashier.ts"

type Providers = ReturnType<typeof cashier.providers>

/** Paying through providers a test controls, and reading what became of each payment. */
export const paying = {
	pay: (orderId: string, providers: Providers, idempotencyKey = randomUUID()) =>
		payments.payOrder(
			{ orderId, paymentMethod: "tok_test", idempotencyKey },
			providers,
		),
	outcomes: (view: OrderView) =>
		view.payments.map((payment) => [payment.kind, payment.outcome]),
}
