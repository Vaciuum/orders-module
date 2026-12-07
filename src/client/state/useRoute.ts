import { useEffect, useState } from "react"

export type Route = { screen: "shop" | "orders" | "order"; orderId?: string }

/** `#/` shop, `#/orders` order list, `#/orders/<id>` one order. */
const parse = (hash: string): Route => {
	const [, section, orderId] = hash.split("/")
	if (section !== "orders") return { screen: "shop" }
	return orderId ? { screen: "order", orderId } : { screen: "orders" }
}

export function useRoute() {
	const [hash, setHash] = useState(location.hash)
	useEffect(() => {
		const follow = () => setHash(location.hash)
		addEventListener("hashchange", follow)
		return () => removeEventListener("hashchange", follow)
	}, [])
	return parse(hash)
}
