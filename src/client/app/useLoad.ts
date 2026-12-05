import { useCallback, useEffect, useState } from "react"
import { reason } from "./reason.ts"

type Loaded<T> = { data?: T; error?: string }

/** Loads on mount and whenever `load` changes; an answer to an older request is dropped. */
export function useLoad<T>(load: () => Promise<T>) {
	const [state, setState] = useState<Loaded<T>>({})
	const [version, setVersion] = useState(0)
	useEffect(() => {
		let current = true
		load().then(
			(data) => current && setState({ data }),
			(error) => current && setState({ error: reason(error) }),
		)
		return () => {
			current = false
		}
	}, [load, version])
	const reload = useCallback(() => setVersion((v) => v + 1), [])
	return { ...state, reload }
}
