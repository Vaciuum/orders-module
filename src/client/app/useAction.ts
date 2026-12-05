import { useState } from "react"
import { reason } from "./reason.ts"

/** Runs one change at a time, remembering the error to show. */
export function useAction<T>(
	action: () => Promise<T>,
	onDone: (result: T) => void,
) {
	const [pending, setPending] = useState(false)
	const [error, setError] = useState<string>()
	const run = async () => {
		setPending(true)
		setError(undefined)
		try {
			onDone(await action())
		} catch (failure) {
			setError(reason(failure))
		} finally {
			setPending(false)
		}
	}
	return { run, pending, error }
}
