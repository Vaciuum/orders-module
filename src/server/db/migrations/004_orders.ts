import { type Kysely, sql } from "kysely"

export async function up(db: Kysely<unknown>) {
	await sql`
		CREATE TYPE payment_status AS ENUM ('unpaid', 'paid', 'expired', 'refunded');

		CREATE TABLE orders (
			id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
			customer_id text NOT NULL REFERENCES customers,
			idempotency_key text NOT NULL,
			payment_status payment_status NOT NULL DEFAULT 'unpaid',
			currency text NOT NULL,
			delivery_country text NOT NULL,
			vat_rate_bps int NOT NULL CHECK (vat_rate_bps >= 0),
			coupon_code text,
			discount_bps int CHECK (discount_bps > 0),
			subtotal_minor bigint NOT NULL CHECK (subtotal_minor >= 0),
			discount_minor bigint NOT NULL CHECK (discount_minor >= 0),
			vat_minor bigint NOT NULL CHECK (vat_minor >= 0),
			total_minor bigint NOT NULL CHECK (total_minor >= 0),
			created_at timestamptz NOT NULL DEFAULT now(),
			expires_at timestamptz NOT NULL,
			UNIQUE (customer_id, idempotency_key),
			CHECK (total_minor = subtotal_minor - discount_minor + vat_minor)
		);

		CREATE INDEX unpaid_orders_by_deadline ON orders (expires_at)
			WHERE payment_status = 'unpaid'
	`.execute(db)
}
