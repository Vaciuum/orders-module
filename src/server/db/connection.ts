import { CamelCasePlugin, Kysely, PostgresDialect } from "kysely"
import pg from "pg"
import { requiredEnv } from "#lib/requiredEnv.ts"
import type { DB } from "./schema/database.ts"

// Money and counts are bigint in Postgres and whole numbers in JavaScript.
pg.types.setTypeParser(pg.types.builtins.INT8, Number)

const pool = new pg.Pool({ connectionString: requiredEnv("DATABASE_URL") })

// Postgres may drop an idle connection (a restart, a network blip). The pool replaces it;
// without a listener Node would treat the event as fatal and stop the process.
pool.on("error", (error) =>
	console.error("database connection lost:", error.message),
)

export const db = new Kysely<DB>({
	dialect: new PostgresDialect({ pool }),
	plugins: [new CamelCasePlugin()],
})
