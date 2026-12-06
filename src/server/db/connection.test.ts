import assert from "node:assert/strict"
import { execFile } from "node:child_process"
import { test } from "node:test"
import { promisify } from "node:util"

const run = promisify(execFile)
const connection = new URL("./connection.ts", import.meta.url).href

test("Postgres dropping an idle connection doesn't kill the process; the next query works", async () => {
	const script = `
		import pg from "pg"
		import { sql } from "kysely"
		import { db } from "${connection}"
		await sql\`select 1\`.execute(db)
		const admin = new pg.Client({ connectionString: process.env.DATABASE_URL })
		await admin.connect()
		await admin.query("select pg_terminate_backend(pid) from pg_stat_activity where datname = current_database() and pid <> pg_backend_pid()")
		await admin.end()
		await new Promise((arrived) => setTimeout(arrived, 100))
		await sql\`select 1\`.execute(db)
		await db.destroy()`
	const { stderr } = await run(process.execPath, [
		"--input-type=module",
		"--eval",
		script,
	])
	assert.match(stderr, /database connection lost/)
})
