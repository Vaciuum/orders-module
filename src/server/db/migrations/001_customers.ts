import { type Kysely, sql } from "kysely"

export async function up(db: Kysely<unknown>) {
	await sql`
		CREATE TABLE customers (
			id text PRIMARY KEY,
			name text NOT NULL,
			email text NOT NULL UNIQUE CHECK (email = lower(email)),
			delivery_country text NOT NULL,
			order_currency text NOT NULL,
			completed_orders_count int NOT NULL DEFAULT 0 CHECK (completed_orders_count >= 0),
			abandoned_orders_count int NOT NULL DEFAULT 0 CHECK (abandoned_orders_count >= 0)
		)
	`.execute(db)
}
