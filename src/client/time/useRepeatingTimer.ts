import { useEffect } from "react"

/** Calls `tick` every `ms` while the component is on screen. */
export function useRepeatingTimer(ms: number, tick: () => void) {
	useEffect(() => {
		const timer = setInterval(tick, ms)
		return () => clearInterval(timer)
	}, [ms, tick])
}
