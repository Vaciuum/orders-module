import { type Kysely, sql } from "kysely"

/** An email service can later report what became of an email: delivered or bounced. Each email's key is
 * defined here, once, so the report can name it and the sender can drop a repeat. */
export async function up(db: Kysely<unknown>) {
	await sql`
		CREATE TYPE delivery_status AS ENUM ('delivered', 'bounced');

		ALTER TABLE notifications
			ADD COLUMN dedupe_key text NOT NULL
				GENERATED ALWAYS AS (event_id::text || ':' || channel) STORED,
			ADD COLUMN delivery delivery_status,
			ADD COLUMN delivery_reported_at timestamptz;

		CREATE UNIQUE INDEX notifications_by_dedupe_key ON notifications (dedupe_key)
	`.execute(db)
}
