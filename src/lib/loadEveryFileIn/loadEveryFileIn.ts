import { readdir } from "node:fs/promises"

const isModule = (file: string) =>
	file.endsWith(".ts") && !file.endsWith(".test.ts")

const loadOne = async (folder: URL, file: string) => {
	const exports = Object.values(await import(new URL(file, folder).href))
	if (exports.length !== 1) {
		throw new Error(`${file} must have exactly one export`)
	}
	return [file.replace(/\.ts$/, ""), exports[0]] as const
}

/** Every module in `folder`, keyed by file name: drop a file in, it is loaded. */
export async function loadEveryFileIn<T>(
	folder: URL,
): Promise<Record<string, T>> {
	const files = (await readdir(folder)).filter(isModule)
	const entries = await Promise.all(files.map((file) => loadOne(folder, file)))
	return Object.fromEntries(entries) as Record<string, T>
}
