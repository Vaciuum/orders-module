import type { Database } from "../../../db/Database.ts"
import type { PaymentStatus } from "../../../db/schema/database.ts"
import type { lockOrder } from "./lockOrder.ts"

type Order = Awaited<ReturnType<typeof lockOrder>>
type ProviderCall = {
	provider: string
	outcome: "succeeded" | "failed"
	reference: string | null
}

/** What makes a charge or a refund different; everything else is the same `settle`. */
export type Settlement<Request> = {
	kind: "charge" | "refund"
	from: PaymentStatus
	to: PaymentStatus
	callProvider(
		db: Database,
		order: Order,
		request: Request,
	): Promise<ProviderCall>
}
