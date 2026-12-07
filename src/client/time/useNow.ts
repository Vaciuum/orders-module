import { useCallback, useState } from "react"
import { useRepeatingTimer } from "./useRepeatingTimer.ts"

/** The current time, refreshed every `tickMs`, for countdowns. */
export function useNow(tickMs: number) {
	const [now, setNow] = useState(Date.now)
	useRepeatingTimer(
		tickMs,
		useCallback(() => setNow(Date.now()), []),
	)
	return now
}
