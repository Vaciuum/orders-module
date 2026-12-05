type VatRate = { from: string; basisPoints: number }

/** Every business value, reviewed in git. Durations are milliseconds. */
export const policy = {
	orderExpiryMs: 10 * 60_000,
	expirySweepEveryMs: 60_000,
	notificationPollEveryMs: 1_000,
	notificationMaxAttempts: 5,
	notificationFirstRetryMs: 5_000,
	messageLocale: "en-GB",
	/** Standard VAT by delivery country: countries we are registered in. */
	vatRates: {
		GB: [{ from: "2011-01-04", basisPoints: 2_000 }],
		IE: [{ from: "2021-03-01", basisPoints: 2_300 }],
	} as Record<string, VatRate[]>,
}
