import { type Kysely, sql } from "kysely"

export async function up(db: Kysely<unknown>) {
	await sql`
		CREATE TYPE payment_kind AS ENUM ('charge', 'refund');
		CREATE TYPE payment_outcome AS ENUM ('succeeded', 'failed');

		CREATE TABLE payments (
			id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
			order_id uuid NOT NULL REFERENCES orders,
			kind payment_kind NOT NULL,
			outcome payment_outcome NOT NULL,
			provider text NOT NULL,
			provider_reference text,
			idempotency_key text NOT NULL,
			occurred_at timestamptz NOT NULL DEFAULT now(),
			UNIQUE (order_id, idempotency_key)
		);

		CREATE UNIQUE INDEX one_success_per_kind ON payments (order_id, kind)
			WHERE outcome = 'succeeded'
	`.execute(db)
}
