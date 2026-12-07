import { sql } from "kysely"
import type { Database } from "../../../db/Database.ts"
import type { PaymentKind } from "../../../db/schema/database.ts"
import { policy } from "../../../policy.ts"

type Attempt = {
	orderId: string
	kind: PaymentKind
	provider: string
	paymentMethod: string | null
	idempotencyKey: string
	requestFingerprint: string
}

/** A provider call about to be made, written as pending. The retry worker leaves it alone until the first wait has passed. */
export const insertAttempt = (db: Database, attempt: Attempt) =>
	db
		.insertInto("payments")
		.values({
			...attempt,
			outcome: "pending",
			nextAttemptAt: sql<Date>`now() + ${policy.paymentFirstRetryMs} * interval '1 millisecond'`,
		})
		.returningAll()
		.executeTakeFirstOrThrow()
