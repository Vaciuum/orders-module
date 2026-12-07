import { type Kysely, sql } from "kysely"

/** A customer can cancel an unpaid order. Nothing in this migration run uses the new value, so ADD VALUE is safe
 * even though Kysely runs every pending migration in one transaction. */
export async function up(db: Kysely<unknown>) {
	await sql`ALTER TYPE payment_status ADD VALUE 'cancelled'`.execute(db)
}
