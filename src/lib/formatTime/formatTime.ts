/** A moment as an ISO 8601 UTC string, whether it arrives as a Date or as JSON text. */
export const formatTime = (moment: Date | string) =>
	new Date(moment).toISOString()
