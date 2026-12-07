import { useState } from "react"
import type { Answer } from "#shared/answer/Answer.ts"
import { catchNetworkFailure } from "./catchNetworkFailure.ts"
import { errorText } from "./errorText.ts"

/** Runs one change at a time: its value goes to `onDone`, its error becomes words to show. */
export function useAction<Value>(
	action: () => Promise<Answer<Value>>,
	onDone: (value: Value) => void,
) {
	const [pending, setPending] = useState(false)
	const [error, setError] = useState<string>()
	const run = async () => {
		setPending(true)
		setError(undefined)
		const answer = await catchNetworkFailure(action())
		setPending(false)
		if (answer.ok) onDone(answer.value)
		else setError(errorText(answer.error))
	}
	return { run, pending, error }
}
