import { z } from "zod"
import type { Answer } from "#shared/answer/Answer.ts"
import type { ApiError } from "#shared/answer/ApiError.ts"
import { Refusal } from "../orders/common/Refusal.ts"

const apiErrorOf = (error: unknown): ApiError => {
	if (error instanceof Refusal) return error.apiError
	if (error instanceof z.ZodError) {
		const fields = error.issues.map((issue) => issue.path.join("."))
		return { code: "INVALID_INPUT", fields }
	}
	console.error(error)
	return { code: "UNEXPECTED" }
}

/** Runs a step and answers with its value, or with the error a client may see. An unexpected one is logged and stays here. */
export async function answer<Value>(
	step: () => Promise<Value>,
): Promise<Answer<Value>> {
	try {
		return { ok: true, value: await step() }
	} catch (error) {
		return { ok: false, error: apiErrorOf(error) }
	}
}
