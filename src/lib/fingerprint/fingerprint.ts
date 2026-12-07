import { createHash } from "node:crypto"

const sortedKeys = (_key: string, value: unknown) =>
	value && typeof value === "object" && !Array.isArray(value)
		? Object.fromEntries(
				Object.entries(value).sort(([a], [b]) => a.localeCompare(b)),
			)
		: value

/** A short hash of a request, the same whatever order its fields come in: two requests match if their fingerprints do. */
export const fingerprint = (request: unknown) =>
	createHash("sha256").update(JSON.stringify(request, sortedKeys)).digest("hex")
