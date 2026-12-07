import type { Answer } from "#shared/answer/Answer.ts"

/** A call that never got an answer (network down, server unreachable) is logged here and reads as an unexpected error. */
export const catchNetworkFailure = <Value>(
	call: Promise<Answer<Value>>,
): Promise<Answer<Value>> =>
	call.catch((failure): Answer<Value> => {
		console.error(failure)
		return { ok: false, error: { code: "UNEXPECTED" } }
	})
