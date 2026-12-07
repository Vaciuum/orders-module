import assert from "node:assert/strict"
import { mkdtemp, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"
import { pathToFileURL } from "node:url"
import { loadEveryFileIn } from "./loadEveryFileIn.ts"

test("loads every module in a folder, named by its file", async () => {
	const folder = await mkdtemp(join(tmpdir(), "modules-"))
	await writeFile(join(folder, "first.ts"), "export const first = 1\n")
	await writeFile(join(folder, "second.ts"), "export const second = 2\n")
	const modules = await loadEveryFileIn(pathToFileURL(`${folder}/`))
	assert.deepEqual(modules, { first: 1, second: 2 })
})

test("skips test files sitting in the folder", async () => {
	const folder = await mkdtemp(join(tmpdir(), "modules-"))
	await writeFile(join(folder, "only.ts"), "export const only = 1\n")
	await writeFile(join(folder, "only.test.ts"), "export const ignored = 2\n")
	const modules = await loadEveryFileIn(pathToFileURL(`${folder}/`))
	assert.deepEqual(modules, { only: 1 })
})
