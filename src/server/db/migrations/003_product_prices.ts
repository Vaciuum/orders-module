import { type Kysely, sql } from "kysely"

export async function up(db: Kysely<unknown>) {
	await sql`
		CREATE TABLE product_prices (
			product_id text NOT NULL REFERENCES products,
			currency text NOT NULL,
			amount_minor bigint NOT NULL CHECK (amount_minor >= 0),
			PRIMARY KEY (product_id, currency)
		)
	`.execute(db)
}
