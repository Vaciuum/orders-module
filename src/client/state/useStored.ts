import { useCallback, useState } from "react"

const read = <T>(key: string, initial: T): T => {
	const saved = localStorage.getItem(key)
	return saved === null ? initial : (JSON.parse(saved) as T)
}

/** State that survives a reload, kept in this browser only. Saved as it is set, so leaving a screen loses nothing. */
export function useStored<T>(key: string, initial: T) {
	const [value, setValue] = useState(() => read(key, initial))
	const store = useCallback(
		(next: T) => {
			localStorage.setItem(key, JSON.stringify(next))
			setValue(next)
		},
		[key],
	)
	return [value, store] as const
}
