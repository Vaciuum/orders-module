import { promises as fs } from "node:fs"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { FileMigrationProvider, Migrator } from "kysely/migration"
import { db } from "./connection.ts"

const provider = new FileMigrationProvider({
	fs,
	path,
	migrationFolder: fileURLToPath(new URL("./migrations", import.meta.url)),
	import: (file) => import(pathToFileURL(file).href),
})
const { error, results } = await new Migrator({
	db,
	provider,
}).migrateToLatest()

for (const result of results ?? []) {
	console.log(`migration ${result.migrationName}: ${result.status}`)
}
await db.destroy()
if (error) throw error
