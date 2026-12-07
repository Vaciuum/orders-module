import type { Kysely } from "kysely"

/** What each idempotency key was first used for, so a key reused for a different request is refused.
 * Rows made before this migration get an empty fingerprint. */
export async function up(db: Kysely<unknown>) {
	for (const table of ["orders", "payments"]) {
		await db.schema
			.alterTable(table)
			.addColumn("request_fingerprint", "text", (column) =>
				column.notNull().defaultTo(""),
			)
			.execute()
		await db.schema
			.alterTable(table)
			.alterColumn("request_fingerprint", (column) => column.dropDefault())
			.execute()
	}
}
