import type { Kysely } from "kysely"
import type { DB } from "./schema/database.ts"

/** The database or a transaction on it: every query takes one first. */
export type Database = Kysely<DB>
