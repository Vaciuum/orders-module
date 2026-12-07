import { useMemo } from "react"
import { useIntentKey } from "../api/useIntentKey.ts"
import { useStored } from "./useStored.ts"

type Items = Record<string, number>

const withQuantity = (items: Items, productId: string, quantity: number) => {
	const { [productId]: _, ...others } = items
	return quantity > 0 ? { ...others, [productId]: quantity } : others
}

const requestOf = (items: Items, couponCode: string) => ({
	items: Object.entries(items).map(([productId, quantity]) => ({
		productId,
		quantity,
	})),
	couponCode: couponCode || undefined,
})

/** The cart lives in this browser. Every change to it is a new intent, so a new idempotency key. */
export function useCart(email: string) {
	const [items, setItems] = useStored<Items>(`cart:${email}`, {})
	const [couponCode, setCoupon] = useStored(`coupon:${email}`, "")
	const [intentKey, renewIntent] = useIntentKey()
	const request = useMemo(
		() => requestOf(items, couponCode),
		[items, couponCode],
	)
	const change = (nextItems: Items, nextCoupon: string) => {
		setItems(nextItems)
		setCoupon(nextCoupon)
		renewIntent()
	}
	return {
		items,
		request,
		couponCode,
		intentKey,
		setQuantity: (productId: string, quantity: number) =>
			change(withQuantity(items, productId, quantity), couponCode),
		setCouponCode: (code: string) => change(items, code),
		clear: () => change({}, ""),
	}
}
