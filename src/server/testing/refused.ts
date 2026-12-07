import assert from "node:assert/strict"
import type { ApiError } from "#shared/answer/ApiError.ts"
import { Refusal } from "../orders/common/Refusal.ts"

/** For `assert.rejects`: the error is a refusal with exactly this code and these details. */
export const refused = (expected: ApiError) => (error: unknown) => {
	assert.ok(error instanceof Refusal, `expected a refusal, got ${error}`)
	assert.deepEqual(error.apiError, expected)
	return true
}
