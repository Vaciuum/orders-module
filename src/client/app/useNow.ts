import { useCallback, useState } from "react"
import { useEvery } from "./useEvery.ts"

/** The current time, refreshed every `tickMs`, for countdowns. */
export function useNow(tickMs: number) {
	const [now, setNow] = useState(Date.now)
	useEvery(
		tickMs,
		useCallback(() => setNow(Date.now()), []),
	)
	return now
}
