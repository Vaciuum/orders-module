import type { Selectable } from "kysely"
import type { Database } from "../../db/Database.ts"
import type {
	PaymentKind,
	PaymentStatus,
	Payments,
} from "../../db/schema/database.ts"
import type { PaymentProvider } from "../../providers/payments/contract.ts"

type Order = { id: string; totalMinor: number; currency: string }

/** What makes a charge or a refund different; record → call → apply is the same `processPayment` for both. */
export type PaymentAction = {
	kind: PaymentKind
	from: PaymentStatus
	to: PaymentStatus
	/** The provider that handles it: the configured one for a charge, whoever took the money for a refund. */
	providerFor(db: Database, orderId: string): Promise<string>
	call(
		provider: PaymentProvider,
		order: Order,
		payment: Selectable<Payments>,
		db: Database,
	): ReturnType<PaymentProvider["charge"]>
}
