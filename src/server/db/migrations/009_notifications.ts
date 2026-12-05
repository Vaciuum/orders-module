import { type Kysely, sql } from "kysely"

export async function up(db: Kysely<unknown>) {
	await sql`
		CREATE TABLE notifications (
			event_id bigint NOT NULL REFERENCES order_events,
			channel text NOT NULL,
			recipient text NOT NULL,
			attempts int NOT NULL DEFAULT 0 CHECK (attempts >= 0),
			next_attempt_at timestamptz NOT NULL DEFAULT now(),
			sent_at timestamptz,
			last_error text,
			PRIMARY KEY (event_id, channel)
		);

		CREATE INDEX unsent_notifications_by_due ON notifications (next_attempt_at)
			WHERE sent_at IS NULL
	`.execute(db)
}
