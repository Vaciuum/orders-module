import { type Kysely, sql } from "kysely"

/** A payment can now be in flight: written as `pending` before the provider is called, resolved later.
 * Kysely runs every pending migration in one transaction, where Postgres won't use a value just added
 * with ADD VALUE, so the outcome type is swapped for a new one instead. */
export async function up(db: Kysely<unknown>) {
	await sql`
		DROP INDEX one_success_per_kind;
		ALTER TYPE payment_outcome RENAME TO payment_outcome_before_pending;
		CREATE TYPE payment_outcome AS ENUM ('pending', 'succeeded', 'failed');
		ALTER TABLE payments
			ALTER COLUMN outcome TYPE payment_outcome USING outcome::text::payment_outcome;
		DROP TYPE payment_outcome_before_pending;

		ALTER TABLE payments
			ADD COLUMN payment_method text,
			ADD COLUMN attempts int NOT NULL DEFAULT 0 CHECK (attempts >= 0),
			ADD COLUMN next_attempt_at timestamptz NOT NULL DEFAULT now();

		CREATE UNIQUE INDEX one_success_per_kind ON payments (order_id, kind)
			WHERE outcome = 'succeeded';
		CREATE UNIQUE INDEX one_call_in_flight ON payments (order_id, kind)
			WHERE outcome = 'pending';
		CREATE UNIQUE INDEX one_payment_per_reference ON payments (provider, provider_reference)
			WHERE provider_reference IS NOT NULL;
		CREATE INDEX pending_payments_by_due ON payments (next_attempt_at)
			WHERE outcome = 'pending'
	`.execute(db)
}
