import { type Kysely, sql } from "kysely"

export async function up(db: Kysely<unknown>) {
	await sql`
		CREATE TABLE order_events (
			id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
			order_id uuid NOT NULL REFERENCES orders,
			from_status payment_status NOT NULL,
			to_status payment_status NOT NULL,
			occurred_at timestamptz NOT NULL DEFAULT now()
		);

		CREATE INDEX events_by_order ON order_events (order_id)
	`.execute(db)
}
