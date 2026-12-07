import { useCallback, useEffect, useState } from "react"
import type { Answer } from "#shared/answer/Answer.ts"
import { catchNetworkFailure } from "./catchNetworkFailure.ts"
import { errorText } from "./errorText.ts"

type Loaded<Value> = { data?: Value; error?: string }

/** Loads on mount and whenever `load` changes; an answer to an older request is dropped. */
export function useLoad<Value>(load: () => Promise<Answer<Value>>) {
	const [state, setState] = useState<Loaded<Value>>({})
	const [version, setVersion] = useState(0)
	useEffect(() => {
		let current = true
		catchNetworkFailure(load()).then((answer) => {
			if (!current) return
			if (answer.ok) setState({ data: answer.value })
			else setState({ error: errorText(answer.error) })
		})
		return () => {
			current = false
		}
	}, [load, version])
	const reload = useCallback(() => setVersion((v) => v + 1), [])
	return { ...state, reload }
}
