import { every } from "@orders/lib/every.ts"
import { orders } from "../orders.ts"
import { policy } from "../policy.ts"
import { senders } from "../providers/notification.ts"

console.log(`notification worker started: ${Object.keys(senders).join(", ")}`)
await every(policy.notificationPollEveryMs, () =>
	orders.sendNotifications(senders),
)
