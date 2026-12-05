import { type Kysely, sql } from "kysely"

export async function up(db: Kysely<unknown>) {
	await sql`
		CREATE TABLE order_lines (
			order_id uuid NOT NULL REFERENCES orders,
			product_id text NOT NULL REFERENCES products,
			product_name text NOT NULL,
			unit_price_minor bigint NOT NULL CHECK (unit_price_minor >= 0),
			quantity int NOT NULL CHECK (quantity > 0),
			PRIMARY KEY (order_id, product_id)
		)
	`.execute(db)
}
