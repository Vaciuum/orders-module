import { type Kysely, sql } from "kysely"

export async function up(db: Kysely<unknown>) {
	await sql`
		CREATE TABLE products (
			id text PRIMARY KEY,
			name text NOT NULL,
			short_description text NOT NULL,
			category text,
			in_stock int NOT NULL,
			allow_selling_when_out_of_stock boolean NOT NULL,
			CHECK (in_stock >= 0 OR allow_selling_when_out_of_stock)
		)
	`.execute(db)
}
