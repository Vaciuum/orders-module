import { every } from "@orders/lib/every.ts"
import { orders } from "../orders.ts"
import { policy } from "../policy.ts"

console.log("expiry sweep started")
await every(policy.expirySweepEveryMs, async () => {
	const expired = await orders.expireOrders()
	if (expired > 0) console.log(`expired ${expired} unpaid order(s)`)
})
