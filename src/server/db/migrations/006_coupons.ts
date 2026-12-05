import { type Kysely, sql } from "kysely"

export async function up(db: Kysely<unknown>) {
	await sql`
		CREATE TABLE coupons (
			customer_id text NOT NULL REFERENCES customers,
			code text NOT NULL,
			discount_bps int NOT NULL CHECK (discount_bps > 0 AND discount_bps <= 10000),
			category text,
			expired boolean NOT NULL,
			order_id uuid REFERENCES orders,
			PRIMARY KEY (customer_id, code)
		)
	`.execute(db)
}
