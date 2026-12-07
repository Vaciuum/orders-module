import type { Selectable } from "kysely"
import { fingerprint } from "#lib/fingerprint/fingerprint.ts"
import type { Database } from "../../../db/Database.ts"
import type { Payments } from "../../../db/schema/database.ts"
import { insertAttempt } from "../recordAttempt/insertAttempt.ts"

/** Money that arrived after the order expired goes back: a refund attempt to the same provider, with a key of its own. */
export const giveBack = (db: Database, charge: Selectable<Payments>) =>
	insertAttempt(db, {
		orderId: charge.orderId,
		kind: "refund",
		provider: charge.provider,
		paymentMethod: null,
		idempotencyKey: `give-back:${charge.idempotencyKey}`,
		requestFingerprint: fingerprint({ giveBack: charge.id }),
	})
