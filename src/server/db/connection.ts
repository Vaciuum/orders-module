import { requiredEnv } from "@orders/lib/requiredEnv.ts"
import { CamelCasePlugin, Kysely, PostgresDialect } from "kysely"
import pg from "pg"
import type { DB } from "./schema/database.ts"

// Money and counts are bigint in Postgres and whole numbers in JavaScript.
pg.types.setTypeParser(pg.types.builtins.INT8, Number)

const pool = new pg.Pool({ connectionString: requiredEnv("DATABASE_URL") })

export const db = new Kysely<DB>({
	dialect: new PostgresDialect({ pool }),
	plugins: [new CamelCasePlugin()],
})
