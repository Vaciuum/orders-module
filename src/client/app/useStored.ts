import { useEffect, useState } from "react"

/** State that survives a reload, kept in this browser only. */
export function useStored<T>(key: string, initial: T) {
	const [value, setValue] = useState<T>(() => {
		const saved = localStorage.getItem(key)
		return saved === null ? initial : (JSON.parse(saved) as T)
	})
	useEffect(
		() => localStorage.setItem(key, JSON.stringify(value)),
		[key, value],
	)
	return [value, setValue] as const
}
