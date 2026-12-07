import type { NotNull } from "kysely"
import type { Database } from "../../db/Database.ts"

/** Who took the money for this order, and their reference for it. */
export const successfulCharge = (db: Database, orderId: string) =>
	db
		.selectFrom("payments")
		.select(["provider", "providerReference"])
		.where("orderId", "=", orderId)
		.where("kind", "=", "charge")
		.where("outcome", "=", "succeeded")
		.where("providerReference", "is not", null)
		.$narrowType<{ providerReference: NotNull }>()
		.executeTakeFirstOrThrow()
