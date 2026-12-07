/** Minor units shown as money: the currency decides how many decimals it has. */
export function formatMoney(minor: number, currency: string, locale?: string) {
	const format = new Intl.NumberFormat(locale, { style: "currency", currency })
	const { maximumFractionDigits: decimals } = format.resolvedOptions()
	if (decimals === undefined)
		throw new Error(`${currency} has no known decimals`)
	return format.format(minor / 10 ** decimals)
}
