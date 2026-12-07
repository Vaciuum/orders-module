import type { ApiError } from "./ApiError.ts"

/** What every operation answers: its value, or the error a client may see. */
export type Answer<Value> =
	| { ok: true; value: Value }
	| { ok: false; error: ApiError }
