import type { PaymentKind } from "../../db/schema/database.ts"
import { charge } from "./charge.ts"
import type { PaymentAction } from "./PaymentAction.ts"
import { refund } from "./refund.ts"

/** Each kind of payment and how it is settled; a retried or webhook-answered call finds its kind here. */
export const paymentActions: Record<PaymentKind, PaymentAction> = {
	charge,
	refund,
}
