import { after, beforeEach } from "node:test"
import { sql } from "kysely"
import { db } from "../db/connection.ts"

const emptyEveryTable = async () => {
	const tables = await db.introspection.getTables()
	const names = tables.map((table) => sql.table(table.name))
	await sql`TRUNCATE ${sql.join(names)} RESTART IDENTITY CASCADE`.execute(db)
}

/** Each test starts from empty tables; test files run one at a time. */
export function useTestDatabase() {
	beforeEach(emptyEveryTable)
	after(() => db.destroy())
}
