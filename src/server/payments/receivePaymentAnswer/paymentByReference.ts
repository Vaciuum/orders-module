import type { Database } from "../../db/Database.ts"

/** The call a provider's reference belongs to, if it is one of ours. */
export const paymentByReference = (
	db: Database,
	provider: string,
	reference: string,
) =>
	db
		.selectFrom("payments")
		.selectAll()
		.where("provider", "=", provider)
		.where("providerReference", "=", reference)
		.executeTakeFirst()
