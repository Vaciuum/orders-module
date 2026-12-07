import { repeatingTimer } from "#lib/repeatingTimer/repeatingTimer.ts"
import { orders } from "../orders.ts"
import { policy } from "../policy.ts"

console.log("expiry job started: every minute")
await repeatingTimer(policy.expirySweepEveryMs, async () => {
	const expired = await orders.expireOrders()
	if (expired > 0) console.log(`expired ${expired} unpaid order(s)`)
})
