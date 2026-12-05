import { formatMoney } from "@orders/lib/formatMoney.ts"

/** Money in the customer's own locale. */
export const money = (minor: number, currency: string) =>
	formatMoney(minor, currency)
