/** A length of time as minutes and two-digit seconds: 125_000 ms is "2:05". Time already past is "0:00". */
export function formatDuration(ms: number) {
	const seconds = Math.max(0, Math.round(ms / 1_000))
	return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
}
